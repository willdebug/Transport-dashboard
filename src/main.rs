#![allow(non_snake_case)]
use aletheia::enums::Field;
use axum::{Json, Router, routing::get};
use chrono::Local;
use chrono::Timelike;
use owo_colors::OwoColorize;
use reqwest::Method;
use scraper::Selector;
use serde::{Deserialize, Serialize};
use std::f64;
use std::{collections::HashMap, hash::Hash, process::exit};
use tokio::net::TcpListener;
use tower_http::cors::{Any, CorsLayer};
#[tokio::main]

async fn main() {
    let listener = TcpListener::bind("127.0.0.1:8000").await.unwrap();
    let router = Router::new()
        .route("/trainbattersea", get(trainbattersea))
        .route("/bus", get(bus))
        .route("/trainqueenstown", get(trainqueenstown))
        .route("/tube", get(tube))
        .route("/weather", get(weather))
        .route("/LineStatus/GetLineStatus", get(linestatus_proxy))
        .route("/disruption", get(handledisruption))
        .route("/news", get(news))
        .route("/AQI", get(air_polution))
        .layer(
            CorsLayer::new()
                .allow_methods([Method::GET])
                .allow_origin(Any),
        );

    axum::serve(listener, router)
        .await
        .expect("Failed to start server");
}

use axum::http::{HeaderValue, StatusCode, header::HeaderMap};
use axum::response::IntoResponse;
async fn linestatus_proxy() -> impl IntoResponse {
    let client = reqwest::Client::new();

    match client
        .get("https://now.tfl.gov.uk/LineStatus/GetLineStatus")
        .send()
        .await
    {
        Ok(response) => match response.text().await {
            Ok(body) => {
                let mut headers = HeaderMap::new();
                headers.insert("content-type", HeaderValue::from_static("application/json"));
                (StatusCode::OK, headers, body)
            }
            Err(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                HeaderMap::new(),
                r#"{"error":"Failed to read response"}"#.to_string(),
            ),
        },
        Err(_) => (
            StatusCode::BAD_GATEWAY,
            HeaderMap::new(),
            r#"{"error":"Failed to fetch from TfL"}"#.to_string(),
        ),
    }
}
async fn tube() -> Json<Vec<Arrival>> {
    let arrivals = get_arrival_data("940GZZBPSUST", "BPS").await;
    Json(arrivals)
}

async fn trainbattersea() -> Json<Vec<Arrival>> {
    let services = get_arrivals("BAK").await;
    Json(services)
}

async fn trainqueenstown() -> Json<Vec<Arrival>> {
    let services = get_arrivals("QRB").await;
    Json(services)
}

async fn bus() -> Json<Vec<Arrival>> {
    let mut towards = get_arrival_data("490003690W", "battersea park library").await;
    let outwards = get_arrival_data("490003690E", "battersea park library").await;
    towards.extend(outwards.into_iter());
    Json(towards)
}

#[derive(Hash, Eq, PartialEq, PartialOrd, Ord, Serialize)]
pub struct Arrival {
    Destination: String,
    Line: String,
    Times: Vec<u32>,
}

impl Arrival {
    fn print(&mut self) {
        self.Times.truncate(2);
        let times_str: Vec<String> = self.Times.iter().map(|t| t.to_string()).collect();
        println!(
            "{} to {} arriving in {} mins\n",
            self.Line.bold(),
            self.Destination.bold(),
            times_str.join(", ").bold()
        );
    }

    fn new(Line: String, Destination: String) -> Arrival {
        Arrival {
            Destination,
            Line,
            Times: Vec::with_capacity(2),
        }
    }

    fn add_times(&mut self, time: u32) {
        self.Times.push(time);
    }
    fn order(&mut self) {}
}
///Groups ArrivalData structs into a single Arrival struct for each line + destination in order to
///make the ui less cluttered for the user
///Args : Vec<ArrivalData>
///Returns : Vec<Arrival>
///Possible Errors:
///No destinationName leading to user being shown "No destination"
fn group(data: Vec<ArrivalData>) -> Vec<Arrival> {
    // Map each (line, destination) pair to an Arrival
    let mut map: HashMap<(String, String), Arrival> = HashMap::new();

    for i in data {
        let dest = i
            .destinationName
            .unwrap_or_else(|| "No destination".to_string());
        let key = (i.lineName.clone(), dest.clone());

        map.entry(key)
            .or_insert_with(|| Arrival::new(i.lineName, dest))
            .add_times((i.timeToStation as f32 / 60.0).round() as u32);
    }

    let mut arrivals: Vec<Arrival> = map.into_values().collect();
    arrivals.sort_by_key(|a| a.Line.clone()); // sorts alphabetically by Line
    for i in arrivals.iter_mut() {
        i.Times.sort();
    }
    arrivals
}

#[derive(Deserialize)]
struct child {
    naptanId: String,
}

#[derive(Debug, Deserialize, Default, PartialEq, PartialOrd, Serialize)]
pub struct ArrivalData {
    stationName: String,
    lineName: String,
    timeToStation: u32,
    destinationName: Option<String>,
}

#[derive(Deserialize)]
struct matches {
    id: String,
}

#[derive(Deserialize)]
struct Name_Search {
    matches: Vec<matches>,
}

#[derive(Debug, Serialize)]
struct disruption_data {
    disruption: String,
    distype: String,
    Line: String,
}

async fn get_arrival_data(id: &str, _name: &str) -> Vec<Arrival> {
    let url = format!(
        "https://api.tfl.gov.uk/stopPoint/{id}/Arrivals?app_id=departures&app_key=f006dfa6d16c4c71acfe88acda6bb157"
    );
    let reqwest = match reqwest::get(url).await {
        Ok(T) => T,
        Err(E) => {
            println!("Failed to make request");
            exit(1);
        }
    };
    let request = match reqwest.text().await {
        Ok(T) => T,
        Err(E) => {
            println!("Failed to convert request into text");
            exit(1);
        }
    };

    let mut data: Vec<ArrivalData> = serde_json::from_str(&request).unwrap();
    data.sort_by_key(|i| i.timeToStation);
    let mut data = group(data);
    data.sort_by_key(|i| i.Times[0]);
    data
}

async fn handledisruption() -> Json<Vec<disruption_data>> {
    let url = "https://now.tfl.gov.uk/LineStatus/GetLineStatus";
    let data = getdata(url).await;
    Json(data)
}
#[derive(Deserialize)]
struct disruption_response {
    cardPacks: Vec<Card>,
}
#[derive(Deserialize)]
struct Card {
    cardGroups: Vec<Card_group>,
}
#[derive(Deserialize)]
struct Card_group {
    cards: Option<Vec<linecard>>,
}
#[derive(Deserialize, Clone)]
struct linecard {
    cardParts: Option<Vec<cardpart>>,
    name: Option<String>,
}
#[derive(Deserialize, Clone)]
struct cardpart {
    message: String,
    from: String,
    to: String,
}
async fn getdata(url: &str) -> Vec<disruption_data> {
    let reqwest = reqwest::get(url).await.unwrap().text().await.unwrap();
    let moredata: disruption_response = serde_json::from_str(&reqwest).unwrap();
    let data = &moredata.cardPacks[0];
    let data = &data.cardGroups[0];
    let mut results = Vec::new();
    for i in &data.cards.clone().unwrap() {
        let line = &i.name.clone().unwrap();
        for a in &i.cardParts.clone().unwrap() {
            let disruption = match a.from.as_str() {
                "Rest of line" | "Entire line" => a.from.to_string(),
                _ => format!("{} to {}", a.from, a.to),
            };
            results.push(disruption_data {
                disruption,
                distype: a.message.clone(),
                Line: line.to_string(),
            });
        }
    }

    results
}

use reqwest::{Client, header::ACCEPT};

#[derive(Deserialize, PartialEq, Eq)]
struct Station {
    crsCode: String,

    stationName: String,
}
#[derive(Deserialize)]
struct Responserail {
    trainServices: Vec<Service>,
}
#[derive(Deserialize, Serialize)]
pub struct Service {
    std: String,
    etd: String,
    platform: Option<String>,
    operator: String,
    isCancelled: bool,
    length: u32,
    destination: Vec<destination>,
}
use chrono::NaiveTime;
use chrono::TimeZone;
fn to_mins(service: &Service) -> u32 {
    let now = Local::now();

    // Case 1: "X mins"
    if service.etd.ends_with(" mins")
        && let Some(mins) = service
            .etd
            .strip_suffix(" mins")
            .and_then(|s| s.parse::<u32>().ok())
    {
        return mins;
    }

    // Case 2: "On time" → use std as HH:MM
    let dep_str = if service.etd == "On time" {
        &service.std
    } else {
        &service.etd
    };

    // Case 3: HH:MM string
    let dep_time = NaiveTime::parse_from_str(dep_str, "%H:%M")
        .unwrap_or(NaiveTime::from_hms_opt(0, 0, 0).unwrap());

    // Combine with today's date
    let dep_datetime = now.date_naive().and_time(dep_time);
    let dep_datetime = Local.from_local_datetime(&dep_datetime).unwrap();

    let diff = dep_datetime - now;
    let mins = diff.num_seconds();

    if mins < 0 {
        // Departure is tomorrow
        (mins + 24 * 60) as u32
    } else {
        mins as u32
    }
}

fn to_arrival(services: Vec<Service>) -> Vec<Arrival> {
    let mut arrivaldata = Vec::new();
    for i in services {
        let arrivaldatasingle = ArrivalData {
            stationName: "blank".to_string(),
            lineName: i.operator.to_string(),
            timeToStation: to_mins(&i),
            destinationName: i.destination[0].locationName.clone(),
        };
        arrivaldata.push(arrivaldatasingle);
    }
    let arrival = group(arrivaldata);
    arrival
}

#[derive(Debug, Deserialize, Serialize)]
struct destination {
    locationName: Option<String>,
}
#[derive(Deserialize, Clone, Debug, Serialize)]
struct Calling_point {
    locationName: Option<String>,
}

///Gets arrivals for national rail services using the a stations CRS code
///Possible errors:
///Fails to make request
///Fails to convert response to text
pub async fn get_arrivals(code: &str) -> Vec<Arrival> {
    let client = reqwest::Client::new();
    let text = client.get(format!("https://api1.raildata.org.uk/1010-live-departure-board-dep1_2/LDBWS/api/20220120/GetDepBoardWithDetails/{code}")).header(ACCEPT, "application/json").header("x-apikey","oJGHSwevS01iOjOuyAGA7nHnveLq0iLnaIfMkemTbiGhq6gD").send().await.expect("Failed to query api").text().await.expect("failed to convert response to text");
    let json: Responserail = serde_json::from_str(&text).expect("Failed to deserialise json");
    let services = json.trainServices;
    let services = services
        .into_iter()
        .filter(|i| !i.isCancelled)
        .collect::<Vec<Service>>();
    let mut arrivals: Vec<Arrival> = to_arrival(services)
        .into_iter()
        .filter(|i| i.Times[0] < 40)
        .collect();
    arrivals.sort_by_key(|i| i.Times[0]);
    arrivals
}
#[derive(Debug, Deserialize)]
struct WeatherResponse {
    current: current,
    hourly: Option<hourly>,
}
#[derive(Debug, Deserialize)]
struct hourly {
    precipitation_probability: Vec<u8>,
}
#[derive(Debug, Deserialize)]
struct current {
    temperature_2m: Option<f64>,
    weather_code: Option<u32>,
    is_day: Option<u8>,
    apparent_temperature: Option<f64>,
    relative_humidity_2m: Option<u32>,
}
#[derive(Debug, Serialize)]
struct SimpleForecast {
    weather_code: u32,
    temperature_2m: f64,
    rain_prob: u8,
    is_day: bool,
    feels_like: u32,
    humidity: u32,
}

impl SimpleForecast {
    fn new(fromukmo: WeatherResponse, fromopen: WeatherResponse) -> Self {
        let weather_code = fromukmo.current.weather_code.unwrap();
        let temperature_2m = fromukmo.current.temperature_2m.unwrap();
        let feels_like = fromukmo.current.apparent_temperature.unwrap_or(0.0);
        let feels_like = f64::round(feels_like) as u32;
        let humidity = fromukmo.current.relative_humidity_2m.unwrap_or(0);
        let is_day = match fromopen.current.is_day.unwrap() {
            1 => true,
            2 => false,
            _ => false,
        };
        let rain_prob = {
            let time = Local::now();
            let hour = time.hour();

            fromopen.hourly.unwrap().precipitation_probability[hour as usize]
        };
        SimpleForecast {
            weather_code,
            temperature_2m,
            rain_prob,
            is_day,
            humidity,
            feels_like,
        }
    }
}

async fn weather() -> Json<SimpleForecast> {
    let baseurlukmo = "https://api.open-meteo.com/v1/forecast?latitude=51.4748&longitude=-0.1555&current=apparent_temperature,relative_humidity_2m,temperature_2m,precipitation,weather_code,is_day&models=ukmo_seamless&timezone=GMT&forecast_days=1";
    let responseukmo: WeatherResponse = Client::new()
        .get(baseurlukmo)
        .send()
        .await
        .expect("Failed to get weather data")
        .json()
        .await
        .expect("Failed to get text from responseukmo");
    let baseurlopen = "https://api.open-meteo.com/v1/forecast?latitude=51.4748&longitude=-0.1555&hourly=precipitation_probability&current=is_day&timezone=GMT&forecast_days=1";
    let responseopen: WeatherResponse = Client::new()
        .get(baseurlopen)
        .send()
        .await
        .expect("Failed to get weather data")
        .json()
        .await
        .expect("Failed to get text from response open");

    let mut simple = SimpleForecast::new(responseukmo, responseopen);
    simple.temperature_2m = f64::round(simple.temperature_2m);

    Json(simple)
}

async fn news2() -> impl IntoResponse {
    let html = reqwest::get("https://theguardian.com/world/europe-news")
        .await
        .expect("Failed to make request")
        .text()
        .await
        .expect("Failed to get response text");
    let document = scraper::Html::parse_document(&html);
    let mut headline = String::new();
    let selector = Selector::parse("a").expect("Failed to make selector");
    let selected_values = document.select(&selector);
    for selected in selected_values {
        let classname = selected
            .value()
            .attr("class")
            .expect("Failed to find attribute");
        if classname == "dcr-2yd10d" {
            let foundheadline = selected
                .value()
                .attr("aria-label")
                .expect("Failed to get aria label attribute");
            println!("{foundheadline}");
            headline.push_str(foundheadline);
        }
    }
    headline.into_response()
}
use aletheia::GuardianContentClient;
#[derive(Serialize)]
struct Headline {
    title: String,
}
async fn news() -> Json<Vec<Headline>> {
    let apikey = "d01d572d-a4d9-492b-9464-d77f4c30a614";
    let client = GuardianContentClient::new(apikey);
    let mut headlines = Vec::with_capacity(8);
    let response = client
        .build_request()
        .section("uk-news")
        .page_size(8)
        .show_fields(vec![Field::Headline])
        .order_date(aletheia::enums::OrderDate::Published)
        .send()
        .await
        .expect("Failed to make request");
    let results = response.results.expect("Failed to get results");
    for i in results {
        let headline = i
            .fields
            .expect("Failed to get fields")
            .headline
            .expect("Failed to get headline");
        let headline_struct = Headline { title: headline };
        headlines.push(headline_struct);
    }
    Json(headlines)
}

#[derive(Deserialize)]
struct AQI_Response {
    HourlyAirQualityIndex: HourlyAirQualityIndex,
}
#[derive(Deserialize)]
struct HourlyAirQualityIndex {
    LocalAuthority: LocalAuthority,
}

#[derive(Deserialize)]
struct LocalAuthority {
    Site: Site,
}
#[derive(Deserialize)]
struct Site {
    species: Vec<species>,
}
#[derive(Deserialize)]
struct species {
    #[serde(rename = "@AirQualityIndex")]
    AQI: String,
    #[serde(rename = "@AirQualityBand")]
    Band: String,
}
#[derive(Debug, Serialize)]
struct Air_Quality {
    AQI: u32,
    Band: String,
}

async fn air_polution() -> impl IntoResponse {
    let url = "https://api.erg.ic.ac.uk/AirQuality/Hourly/MonitoringIndex/SiteCode=WAA/Json";
    let response: AQI_Response = reqwest::get(url)
        .await
        .expect("Failed to make request")
        .json()
        .await
        .expect("Failed to make response");
    let mut species = response.HourlyAirQualityIndex.LocalAuthority.Site.species;
    species.sort_by_key(|i| {
        i.AQI
            .trim()
            .parse::<u32>()
            .expect("Failed to parse value into unsigned 32 bit integer")
    });
    species.reverse();
    let lowest = &species[0];
    let AQI = lowest
        .AQI
        .parse::<u32>()
        .expect("Failed to parse into 32 bit unsigned integer");
    let band = lowest.Band.to_owned();
    let Air_Quality = Air_Quality { AQI, Band: band };
    Json(Air_Quality)
}
