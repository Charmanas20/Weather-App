const cityInput = document.querySelector(`.city-input`)
const SearchBtn = document.querySelector(`.Search-btn`)

const weatherInfoSection = document.querySelector(`.Weather-info`)
const notFoundSection = document.querySelector(`.not-found`)
const searchCitySection = document.querySelector(`.search-city`)

const countryTxt = document.querySelector(`.country-txt`)
const tempTxt = document.querySelector(`.temp-txt`)
const conditionTxt = document.querySelector(`.condition-txt`)
const humidityValueTxt = document.querySelector(`.humidity-value-txt`)
const windValueTxt = document.querySelector(`.wind-value-txt`)
const weatherSummaryImg = document.querySelector(`.weather-summary-img`)
const currentDateTxt = document.querySelector(`.current-date-txt`)

const forcastItemContainer = document.querySelector(`.forcast-item-container`)

const apiKey = `ad42000baa38a621aa8732a5b671b817`

SearchBtn.addEventListener(`click`, () => {
    if(cityInput.value.trim() != ``) {
        updateWeatherInfo(cityInput.value)
        cityInput.value = ``
         cityInput.blur()
    }
})

cityInput.addEventListener('keydown', (event) => {
    if (event.key == 'Enter' &&
        cityInput.value.trim() != ``
    ) {
        updateWeatherInfo(cityInput.value)
        cityInput.value = ``
        cityInput.blur()
    }
})

async function getFetchData(endPoint, city) {
    const appiURL = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`

    const respone = await fetch(appiURL)

    return respone.json()
}

function getWeatherIcon(id,  icon) {
    const isNight = icon.includes('n');

    if (id <= 232) return `thunderstorm.svg`;
    if (id <= 321) return `drizzle.svg`;
    if (id <= 531) return `rain.svg`;
    if (id <= 622) return `snow.svg`;
    if (id <= 721) return `atmosphere.svg`;

    if (id === 800) return isNight ? `clearnight.svg` : `clear.svg`;
    return isNight ? `cloudsnight.svg` : `clouds.svg`;
    
}

function getCurrentDate() {
    const CurrentDate = new Date()
    const options = {
        weekday: `short`,
        day: `2-digit`,
        month: `short`
    }
    return CurrentDate.toLocaleDateString(`en-GB`,options)
    
}

async function  updateWeatherInfo(city) {
    const weatherData = await getFetchData(`weather`, city)
    if(weatherData.cod != 200){
        showDisplaySelection(notFoundSection)
        return
    }
    

    const{
        name: country,
        main: {temp, humidity},
        weather: [{ id, main, icon }],
        wind: {speed}
    } = weatherData

    countryTxt.textContent = country
    tempTxt.textContent = Math.round(temp)+ `°C`
    conditionTxt.textContent = main
    humidityValueTxt.textContent = humidity + `%`
    windValueTxt.textContent = speed + `M/s`
    
    currentDateTxt.textContent = getCurrentDate() 
    weatherSummaryImg.src =`images/icons/${getWeatherIcon(id, icon)}`

    await updateForecastsInfo(city)
    showDisplaySelection(weatherInfoSection)
}

async function updateForecastsInfo(city) {
    const forcastsDate = await getFetchData(`forecast`, city)

    const timeTaker = `12:00:00`
    const todayDate = new Date().toISOString().split(`T`)[0]

    forcastItemContainer.innerHTML = ``
    forcastsDate.list.forEach(forcastsWeather => {
        if (forcastsWeather.dt_txt.includes(timeTaker) && 
            !forcastsWeather.dt_txt.includes(todayDate)){
           updateForecastsItems(forcastsWeather)
        }
    })
}

function updateForecastsItems(weatherDate) {
    const {
        dt_txt: date,
        weather: [{ id, icon }],
        main: { temp }
    } = weatherDate;

    const dateTaken = new Date(date);
    const dateOption = {
        day: `2-digit`,
        month: `short`
    };
    const dateResult = dateTaken.toLocaleDateString(`en-GB`, dateOption);

    const forecastItem = `
        <div class="forcast-item">
            <h5 class="forcast-item-date">${dateResult}</h5>
            <img src="images/icons/${getWeatherIcon(id, icon)}" class="forcast-item-img">
            <h5 class="forcast-item-temp">${Math.round(temp)} °C</h5>
        </div>
    `;

    forcastItemContainer.insertAdjacentHTML(`beforeend`, forecastItem);
}


function showDisplaySelection(section) {
    [weatherInfoSection, searchCitySection, notFoundSection]
        .forEach(section =>section.style.display = `none`)

    section.style.display = `flex`
 }