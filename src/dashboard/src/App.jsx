import { useEffect, useState } from "react";
import "./App.css";
import buslogo from "/bus.svg";
import logo from "/south-western-railway-seeklogo.png";
import aqi_logo from "/AQI.png";
const TFL_LINE_COLORS = {
  "Bakerloo": "#B36305",
  "Central": "#E32017",
  "Circle": "#FFD300",
  "District": "#00782A",
  "H'smith & City": "#F3A9BB",
  "Jubilee": "#6A7278",
  "Metropolitan": "#751056",
  "Northern": "#000000",
  "Piccadilly": "#0019A8",
  "Victoria": "#00A0E2",
  "Waterloo & City": "#95CDBA",
  "London Overground": "#E86A10",
  "DLR": "#00A4A7",
  "TfL Rail": "#0019A8",
  "Elizabeth line": "#5C20CF",
  "Tram": "#84B817",
  "Lioness": "#F1B41C", // Yellow
  "Mildmay": "#437EC1", // Blue
  "Windrush": "#EF4D5E", // Red
  "Weaver": "#972861", // Maroon
  "Suffragette": "#39B97A", // Green
  "Liberty": "#676767" // Grey
};

const WMO_ICON_MAP_FULL = {
  // 0-3: Clear/Few Clouds (Day/Night)
  0: { day: 'clear-day.svg', night: 'clear-night.svg' },
  1: { day: 'clear-day.svg', night: 'clear-night.svg' },
  2: { day: 'partly-cloudy-day.svg', night: 'partly-cloudy-night.svg' },
  3: { day: 'cloudy.svg', night: 'cloudy.svg' },

  // 4-5, 10: Haze/Mist (Static haze.svg)
  4: { day: 'haze.svg', night: 'haze.svg' },
  5: { day: 'haze.svg', night: 'haze.svg' },

  // 6-9: Dust, Sand, or Haze (Generic cloudy.svg)
  6: { day: 'cloudy.svg', night: 'cloudy.svg' },
  7: { day: 'cloudy.svg', night: 'cloudy.svg' },
  8: { day: 'cloudy.svg', night: 'cloudy.svg' },
  9: { day: 'cloudy.svg', night: 'cloudy.svg' },

  10: { day: 'haze.svg', night: 'haze.svg' },

  // 11-12: Fog/Mist Patches (haze.svg)
  11: { day: 'haze.svg', night: 'haze.svg' },
  12: { day: 'haze.svg', night: 'haze.svg' },

  // 13-14: Visible Phenomena (cloudy.svg)
  13: { day: 'cloudy.svg', night: 'cloudy.svg' },
  14: { day: 'cloudy.svg', night: 'cloudy.svg' },

  // 15-20: Past Precipitation/Visibility (cloudy.svg or rain.svg)
  15: { day: 'cloudy.svg', night: 'cloudy.svg' },
  16: { day: 'cloudy.svg', night: 'cloudy.svg' },
  17: { day: 'cloudy.svg', night: 'cloudy.svg' },
  18: { day: 'cloudy.svg', night: 'cloudy.svg' },
  19: { day: 'cloudy.svg', night: 'cloudy.svg' },
  20: { day: 'cloudy.svg', night: 'cloudy.svg' },

  // 21-23: Precipitation (rain.svg)
  21: { day: 'rain.svg', night: 'rain.svg' },
  22: { day: 'rain.svg', night: 'rain.svg' },
  23: { day: 'rain.svg', night: 'rain.svg' },

  // 24-26: Freezing Fog / Drizzle / Rain (snow.svg / rain.svg)
  24: { day: 'snow.svg', night: 'snow.svg' },
  25: { day: 'rain.svg', night: 'rain.svg' },
  26: { day: 'rain.svg', night: 'rain.svg' },

  // 27-32: Dust/Sandstorm (Generic haze.svg)
  27: { day: 'haze.svg', night: 'haze.svg' },
  28: { day: 'haze.svg', night: 'haze.svg' },
  29: { day: 'haze.svg', night: 'haze.svg' },
  30: { day: 'haze.svg', night: 'haze.svg' },
  31: { day: 'haze.svg', night: 'haze.svg' },
  32: { day: 'haze.svg', night: 'haze.svg' },

  // 33-35: Severe Dust/Sandstorm (Extreme Day/Night Smoke)
  33: { day: 'extreme-day-smoke.svg', night: 'extreme-night-smoke.svg' },
  34: { day: 'extreme-day-smoke.svg', night: 'extreme-night-smoke.svg' },
  35: { day: 'extreme-day-smoke.svg', night: 'extreme-night-smoke.svg' },

  // 36-40: Dust/Sandstorm Phenomena (Generic haze.svg)
  36: { day: 'haze.svg', night: 'haze.svg' },
  37: { day: 'haze.svg', night: 'haze.svg' },
  38: { day: 'haze.svg', night: 'haze.svg' },
  39: { day: 'haze.svg', night: 'haze.svg' },
  40: { day: 'haze.svg', night: 'haze.svg' },

  // 41-44, 46: Clouds/Overcast (Static Cloudy)
  41: { day: 'cloudy.svg', night: 'cloudy.svg' },
  42: { day: 'cloudy.svg', night: 'cloudy.svg' },
  43: { day: 'cloudy.svg', night: 'cloudy.svg' },
  44: { day: 'cloudy.svg', night: 'cloudy.svg' },

  // 45, 48: Fog/Ice Fog (Extreme Day/Night Fog)
  45: { day: 'extreme-day-fog.svg', night: 'extreme-night-fog.svg' },
  46: { day: 'cloudy.svg', night: 'cloudy.svg' },

  // 47: Snow/Ice Spicules (snow.svg)
  47: { day: 'snow.svg', night: 'snow.svg' },
  48: { day: 'extreme-day-fog.svg', night: 'extreme-night-fog.svg' },

  // 49-55: Drizzle (Generic rain.svg)
  49: { day: 'rain.svg', night: 'rain.svg' },
  50: { day: 'rain.svg', night: 'rain.svg' },
  51: { day: 'drizzle.svg', night: 'drizzle.svg' },
  52: { day: 'rain.svg', night: 'rain.svg' },
  53: { day: 'rain.svg', night: 'rain.svg' },
  54: { day: 'rain.svg', night: 'rain.svg' },
  55: { day: 'rain.svg', night: 'rain.svg' },

  // 56, 57: Freezing Drizzle (Extreme Day/Night Snow/Sleet)
  56: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },
  57: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },

  // 58-60: Freezing Drizzle/Rain (Generic rain.svg)
  58: { day: 'rain.svg', night: 'rain.svg' },
  59: { day: 'rain.svg', night: 'rain.svg' },
  60: { day: 'rain.svg', night: 'rain.svg' },

  // 61, 63: Rain/Drizzle (Static rain.svg)
  61: { day: 'rain.svg', night: 'rain.svg' },
  62: { day: 'rain.svg', night: 'rain.svg' }, // Added
  63: { day: 'rain.svg', night: 'rain.svg' },
  64: { day: 'rain.svg', night: 'rain.svg' }, // Added

  // 65: Heavy Rain (Extreme Day/Night Rain)
  65: { day: 'extreme-day-rain.svg', night: 'extreme-night-rain.svg' },

  // 66, 67: Freezing Rain (Extreme Day/Night Snow/Sleet)
  66: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },
  67: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },

  // 68-70: Snow/Rain on ground (Generic cloudy.svg - surface phenomena)
  68: { day: 'cloudy.svg', night: 'cloudy.svg' },
  69: { day: 'cloudy.svg', night: 'cloudy.svg' },
  70: { day: 'cloudy.svg', night: 'cloudy.svg' },

  // 71, 73: Snow (Static snow.svg)
  71: { day: 'snow.svg', night: 'snow.svg' },
  72: { day: 'snow.svg', night: 'snow.svg' }, // Added
  73: { day: 'snow.svg', night: 'snow.svg' },
  74: { day: 'snow.svg', night: 'snow.svg' }, // Added

  // 75: Heavy Snow (Extreme Day/Night Snow)
  75: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },
  76: { day: 'snow.svg', night: 'snow.svg' }, // Added

  // 77: Snow Grains (Extreme Day/Night Snow)
  77: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },

  // 78-81: Showers (Generic rain.svg)
  78: { day: 'rain.svg', night: 'rain.svg' },
  79: { day: 'rain.svg', night: 'rain.svg' },
  80: { day: 'rain.svg', night: 'rain.svg' },
  81: { day: 'rain.svg', night: 'rain.svg' },

  // 82: Violent Showers (Extreme Day/Night Rain)
  82: { day: 'extreme-day-rain.svg', night: 'extreme-night-rain.svg' },

  // 83: Showers (Generic rain.svg)
  83: { day: 'rain.svg', night: 'rain.svg' }, // Added

  // 84: Heavy Showers Snow/Rain Mix (Extreme Day/Night Snow)
  84: { day: 'extreme-day-snow.svg', night: 'extreme-night-snow.svg' },

  // 85-86: Snow Showers (Generic snow.svg)
  85: { day: 'snow.svg', night: 'snow.svg' }, // Added
  86: { day: 'snow.svg', night: 'snow.svg' }, // Added

  // 87-90: Hail/Small Hail Showers (Extreme Day/Night Hail)
  87: { day: 'extreme-day-hail.svg', night: 'extreme-night-hail.svg' },
  88: { day: 'extreme-day-hail.svg', night: 'extreme-night-hail.svg' },
  89: { day: 'extreme-day-hail.svg', night: 'extreme-night-hail.svg' },
  90: { day: 'extreme-day-hail.svg', night: 'extreme-night-hail.svg' },

  // 91-94: T-Storms (Generic rain.svg)
  91: { day: 'rain.svg', night: 'rain.svg' }, // Added
  92: { day: 'rain.svg', night: 'rain.svg' }, // Added
  93: { day: 'rain.svg', night: 'rain.svg' }, // Added
  94: { day: 'rain.svg', night: 'rain.svg' }, // Added

  // 95, 97: T-Storms w/ Rain/Snow (Extreme Day/Night Rain)
  95: { day: 'extreme-day-rain.svg', night: 'extreme-night-rain.svg' },
  96: { day: 'extreme-day-hail.svg', night: 'extreme-night-hail.svg' },
  97: { day: 'extreme-day-rain.svg', night: 'extreme-night-rain.svg' },

  // 98: Tornado (Unique tornado.svg)
  98: { day: 'tornado.svg', night: 'tornado.svg' }, // Added

  // 99: T-Storms w/ Hail (Extreme Day/Night Hail)
  99: { day: 'extreme-day-hail.svg', night: 'extreme-night-hail.svg' },
};

function Weather() {
  const [weather, setWeather] = useState(null);
  const [tick, Settick] = useState(0);
  useEffect(() => {
    let timer = setInterval(() => Settick(prev => prev + 1), 240000);
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    fetch("http://127.0.0.1:8000/weather")
      .then(res => res.json())
      .then(data => setWeather(data))
      .catch(err => console.error("Weather fetch error:", err));
  }, [tick]);

  if (!weather) return <p className="buscontainer">Loading weather...</p>;

  const nightorday = weather.is_day ? "day" : "night";
  const code = Number(weather.weather_code);
  const iconObj = WMO_ICON_MAP_FULL[code];
  const icon = iconObj ? iconObj[nightorday] : 'not-available.svg';
  const finalIcon = "/svg/" + icon;
  let rainprob = weather.rain_prob
  let feelslike = weather.feels_like
  let humidity = weather.humidity

  return (
    <div className="imagecontainer">
      <img src={finalIcon} alt="image" className="weathericon" />
      <Datepanel />
      <p className="temperature">{weather.temperature_2m}C</p>
      <div className="smaller_icons">
        <Air_Quality />

        <img className="smalliconhumidity" src="/svg/humidity.png" alt="humidity" />
        <p className="humidity">{humidity}%</p>
        <img className="feelsicon" src="/feels.svg" alt="feelslike" />
        <p className="feels">{feelslike}C</p>
        <img className="rainprobicon" src="/rain.png" alt="rainprob" />
        <p className="rainprob">{rainprob}%</p>
      </div>
    </div>
  );
}

function App() {


  return (
    <div className="whole">
      <Weather />
      <Bus />
      <Trainbattersea></Trainbattersea>
      <Trainqueenstown></Trainqueenstown>
<<<<<<< HEAD
      <Disruption />
      <News />
=======
      <Disruption/>
>>>>>>> 4d679f20134978df119ae69267ac361bfe0387fd
    </div>
  );
}

function Bus() {
  const [bus, setBus] = useState([]);
  const [tick, Settick] = useState(0);
  useEffect(() => {
    let timer = setInterval(() => Settick(prev => prev + 1), 30000);
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetch("http://127.0.0.1:8000/bus")
      .then((res) => res.json())
      .then((data) => setBus(data))
      .catch((err) => console.error(err));
  }, [tick]);

  return (
    <div className="buscontainer">
      <img className="imagebus" src={buslogo} alt="buslogo" />
      {bus.length === 0
        ? <p>Loading buses...</p>
        : (
          <table className="bus-table">
            <thead>
              <tr>
                <th>Line</th>
                <th>Destination</th>
                <th>Times</th>
              </tr>
            </thead>
            <tbody>
              {bus.map((service, index) => (

                <Row
                  key={index}
                  time1={service.Times[0]}
                  time2={service.Times[1]}
                  destination={service.Destination}
                  line={service.Line}
                />
              ))}
            </tbody>
          </table>
        )}
    </div>
  );
}

function Row({ time1, time2, line, destination }) {
  let time1kind, time2kind, bubble1, bubble2;
  if (time1 <= 1) {
    time1kind = "soon";
    bubble1 = "soonbubble"
  } else {
    time1kind = "time"
    bubble1 = "bubble"
  }
  if (time2 <= 1) {
    time2kind = "soon"
    bubble2 = "soonbubble"
  } else {
    time2kind = "time"
    bubble2 = "bubble"
  }
  return (
    <tr>
      <td className="line">{line}</td>
      <td className="destination">{destination}</td>
      <td className={time1kind}>
        <span className={bubble1}>{time1}</span>
      </td>
      <td className={time2kind}>
        <span className={bubble2}>{time2}</span>
      </td>
    </tr>
  );
}

function Trainbattersea() {
  const [bus, setBus] = useState([]);
  const [tick, Settick] = useState(0);
  useEffect(() => {
    let timer = setInterval(() => Settick(prev => prev + 1), 30000);
    return () => clearInterval(timer)
  }, [])


  useEffect(() => {
    fetch("http://127.0.0.1:8000/trainbattersea")
      .then((res) => res.json())
      .then((data) => setBus(data))
      .catch((err) => console.error(err));
  }, [tick]);

  return (
    <div className="buscontainer">
      <img className="southernimage" src="https://www.clipartmax.com/png/middle/61-615799_southern-railway-uk-logo.png" alt="Southern Railway Uk Logo@clipartmax.com"></img>
      {bus.length === 0
<<<<<<< HEAD
        ? <p>Loading buses...</p>
=======
        ? <p>Loading trains...</p>
>>>>>>> 4d679f20134978df119ae69267ac361bfe0387fd
        : (
          <table className="bus-table">
            <thead>
              <tr>
                <th>Line</th>
                <th>Destination</th>
                <th>Times</th>

              </tr>
            </thead>
            <tbody>
              {bus.map((service, index) => (
                <Row
                  key={index}
                  time1={service.Times[0]}
                  time2={service.Times[1]}
                  destination={service.Destination}
                  line={service.Line}
                />
              ))}
            </tbody>
          </table>
        )}
    </div>
  );
}

function Trainqueenstown() {
  const [bus, setBus] = useState([]);
  const [tick, Settick] = useState(0);
  useEffect(() => {
    let timer = setInterval(() => Settick(prev => prev + 1), 30000);
    return () => clearInterval(timer)
  }, [])


  useEffect(() => {
    fetch("http://127.0.0.1:8000/trainqueenstown")
      .then((res) => res.json())
      .then((data) => setBus(data))
      .catch((err) => console.error(err));
  }, [tick]);

  return (
    <div className="buscontainer">
      <img className="image" src={logo} alt="logo" />
      {bus.length === 0
<<<<<<< HEAD
        ? <p>Loading buses...</p>
=======
        ? <p>Loading trains...</p>
>>>>>>> 4d679f20134978df119ae69267ac361bfe0387fd
        : (
          <table className="bus-table">
            <thead>
              <tr>
                <th>Line</th>
                <th>Destination</th>
                <th>Times</th>

              </tr>
            </thead>
            <tbody>
              {bus.map((service, index) => (
                <Row
                  key={index}
                  time1={service.Times[0]}
                  time2={service.Times[1]}
                  destination={service.Destination}
                  line={service.Line}
                />
              ))}
            </tbody>
          </table>
        )}
    </div>
  );
}


function Time() {
  let time = new Date();
  let hours = time.getHours();
<<<<<<< HEAD
  let minutes = time.getMinutes();
=======
  const minutes = String(time.getMinutes()).padStart(2, "0");
>>>>>>> 4d679f20134978df119ae69267ac361bfe0387fd
  let month = time.getMonth();
  let day = time.getDate();
  let year = time.getFullYear();
  const formattedTime = `${hours}:${minutes}`;
  return (
    <div className="timecontainer">
      <p className="hourmin">{formattedTime}</p>

    </div>
  )
}

function Disruption2() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/linestatus.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="tfl-component" data-component-type="linestatus"></div>
  );
}
const TFL_LINE_ICONS = {
  "Bakerloo": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-bakerloo-24@2x.png",
  "Central": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-central-24@2x.png",
  "Circle": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-circle-24@2x.png",
  "District": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-district-24@2x.png",
  "H'smith & City": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-hammersmithandcity-24@2x.png",
  "Jubilee": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-jubilee-24@2x.png",
  "Metropolitan": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-metropolitan-24@2x.png",
  "Northern": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-northern-24@2x.png",
  "Piccadilly": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-piccadilly-24@2x.png",
  "Victoria": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-victoria-24@2x.png",
  "Waterloo & City": "https://citymapper.com/static-img?src=routeicon-uk-london-tube-waterlooandcity-24@2x.png",
  "London Overground": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-24@2x.png",
  "DLR": "https://citymapper.com/static-img?src=routeicon-uk-london-dlr-24@2x.png",
  "TfL Rail": "https://citymapper.com/static-img?src=routeicon-uk-london-tflrail-24@2x.png",
  "Elizabeth line": "https://citymapper.com/static-img?src=routeicon-uk-london-crossrail-24@2x.png,icon-summary-uk-london-TfLRail@2x.png,icon-summary-uk-london-crossrail@2x.png,icon-summary-generic-metro@2x.png,icon-summary-generic-rail@2x.png",
  "Tram": "https://citymapper.com/static-img?src=routeicon-uk-london-tram-24@2x.png",
  "Lioness": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-lioness-24@2x.png",
  "Mildmay": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-mildmay-24@2x.png",
  "Windrush": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-windrush-24@2x.png",
  "Weaver": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-weaver-24@2x.png",
  "Suffragette": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-suffragette-24@2x.png",
  "Liberty": "https://citymapper.com/static-img?src=routeicon-uk-london-overground-liberty-24@2x.png"
};


function Disruption_row({ distype, disruption, line, id }) {
  let colour = TFL_LINE_COLORS[line];
  let url = TFL_LINE_ICONS[line]
  return (
    < div className="disruptionrow" id={id} >
      <img className="lineicon" src={url} alt="hello" />
      <p className="linename" style={{ color: colour }}>{line}</p>
      <p className="distype">{distype}</p>
      <p className="disruption">{disruption}</p>
    </div >
  )

}
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function Disruption() {
  const [disruption, Setdisruption] = useState([])
  const [tick, settick] = useState(0);
  useEffect(() => {
    let intervel = setInterval(() => settick(prev => prev + 1), 30000);
    return () => clearInterval(intervel);
  }, [])
  useEffect(() => {
    fetch("http://127.0.0.1:8000/disruption").then(data => data.json()).then(jsondata => Setdisruption(jsondata)).catch(error => console.error(error))

  }, [tick])
  useEffect(() => {

    let i = 0;
    let interval = setInterval(() => {
      let element = document.getElementById(i);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" })
      }
      i = (i + 1) % disruption.length
    }, 3000)
    return () => clearInterval(interval)
  }, [disruption])
  let htmldata = disruption.map((data, index) => <Disruption_row id={index} distype={data.distype} key={index} line={data.Line} disruption={data.disruption} />)
  return (<div className="disruptions">
    {htmldata}
  </div>)
}

function Binday() {
  let date = new Date;
  let dayofweek = date.getDay();
  var binday
  if (dayofweek == 1 || dayofweek == 3) {
    binday = true
  } else {
    binday = false
  }
  var imglink;
  if (binday == true) {
    imglink = "/accept.png"
  } else {
    imglink = "/cross.png"
  }
  return (
    <div className="binpanel">
      <img src="/trash-bin.png" alt="binicon" className="binicon" />
      <img className="tickorcross" src={imglink} alt="binday" />
    </div>
  )

}


const dayNames = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

const monthNames = {
  0: "January",
  1: "February",
  2: "March",
  3: "April",
  4: "May",
  5: "June",
  6: "July",
  7: "August",
  8: "September",
  9: "October",
  10: "November",
  11: "December",
};

function Datepanel() {
  let date = new Date;
  let dayofweek = date.getDay();
  let dayofweekstring = dayNames[dayofweek];
  let month = date.getMonth();
  let monthstring = monthNames[month];
  let datenum = date.getDate();
  let year = date.getFullYear();
  let hour = date.getHours();
  let minute = date.getUTCMinutes()
  let fulldate = hour + ":" + minute + " " + dayofweekstring + " " + datenum + " " + monthstring + " " + year;
  return (
    <div className="date">
      <p className="datestring">{fulldate}</p>
    </div>
  )


}

function News() {
  const [news, Setnews] = useState([]);
  useEffect(() => {
    fetch("http://127.0.0.1:8000/news").then(data => data.json()).then(json => Setnews(json)).catch(error => console.error(error));
  }, [])
  useEffect(() => {
    let i = 0;
    let interval = setInterval(() => {
      let element = document.getElementById(`news${i}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      i = (i + 1) % news.length;

    }, 7000)
    return () => clearInterval(interval);
  }, [news])
  let headlines = news.map((data, index) => <News_row headline={data.title} id={`news${index}`} key={index}></News_row>)
  return (
    <div className="news">
      {headlines}
    </div>
  )
}


function News_row({ headline, id }) {
  return (
    <div className="newsrow" id={id}>
      <p className="newstext">{headline}</p>
    </div>
  )
}


function Air_Quality() {
  const [polution, Setpolution] = useState(null);
  useEffect(() => {
    fetch("http://127.0.0.1:8000/AQI").then(json => json.json()).then(data => Setpolution(data)).catch(error => console.error(error));


  }, [])
  if (!polution) {
    return <p>data loading</p>
  }



  return (
    <div className="AirQual">
      <img className="airlogo" src={aqi_logo} alt="logo" />
      <p className="band">{polution.Band}</p>
    </div>
  )
}






export default App;
