
const AMBEE_API_KEY = "c8d936a9c6d652b9f8fabe2eb8504dd41b7aaca0ea45da841d67956e64b9ebbd";
const AMBEE_CITY_URL = "https://api.ambeedata.com/latest/by-city"; 
const IMG_URL = "https://image.tmdb.org/t/p/w300"; 

document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    

    const city_name = params.get("city") || params.get("id");

    if (city_name) {
        fetch_disaster_location_and_data(city_name);
    } else {
        document.getElementById("disaster-map").innerHTML = "<p>Lỗi: Không tìm thấy tên thành phố để hiển thị thông tin chi tiết.</p>";
    }
});


function fetch_disaster_location_and_data(city) {
    const fetchUrl = `${AMBEE_CITY_URL}?city=${encodeURIComponent(city)}`;
    const mapContainer = document.getElementById("disaster-map");
    const dataGrid = document.getElementById("casts-grid");
    
   
    mapContainer.innerHTML = `<p>Đang tải dữ liệu AQI cho ${city}...</p>`;
    dataGrid.innerHTML = ''; 

    fetch(fetchUrl, {
        method: 'GET',
        headers: {
           
            'x-api-key': AMBEE_API_KEY,
            'Content-type': 'application/json'
        }
    })
    .then(res => {
        if (!res.ok) {
            throw new Error(`Lỗi HTTP: ${res.status}`);
        }
        return res.json();
    })
    .then(data => {
        if (data.status === 'success' && data.data.length > 0) {
            const result = data.data[0];
            
           
            const aqi = result.aqi;
            const lat = result.latitude || 'N/A'; 
            const lon = result.longitude || 'N/A'; 
            const dominant_pollutant = result.dominant_pollutant || 'N/A'; 
            

            let severity = "Low";
            if (aqi > 100) severity = "Moderate";
            if (aqi > 150) severity = "Unhealthy";
            if (aqi > 200) severity = "Very Unhealthy";
            if (aqi > 300) severity = "Hazardous";


            mapContainer.innerHTML = `
                <p>Thông tin bản đồ (Yêu cầu thư viện Bản đồ):</p>
                <p>Địa điểm: ${city}</p>
                <p>Tọa độ tham khảo: Lat ${lat}, Lon ${lon}</p>

            `;
            

            dataGrid.innerHTML = `
                <div class="data-card">
                    <h4>Air Quality Index (AQI)</h4>
                    <p class="highlight">${aqi}</p>
                </div>
                <div class="data-card">
                    <h4>Chất gây ô nhiễm chính</h4>
                    <p class="highlight">${dominant_pollutant}</p>
                </div>
                <div class="data-card">
                    <h4>Mức độ nghiêm trọng</h4>
                    <p class="highlight">${severity}</p>
                </div>
                <div class="data-card">
                    <h4>Tọa độ tham khảo</h4>
                    <p>${lat}, ${lon}</p>
                </div>
            `;

            const titleElement = document.getElementById("movie-title"); 
            if (titleElement) titleElement.textContent = `Chi tiết AQI tại ${city}`;


        } else {
            mapContainer.innerHTML = `<p>Không tìm thấy dữ liệu AQI chi tiết cho thành phố: ${city}.</p>`;
        }
    })
    .catch(err => {
        console.error("Lỗi khi fetch dữ liệu Ambee:", err);
        mapContainer.innerHTML = `<p>Đã xảy ra lỗi khi tải dữ liệu: ${err.message}. (Kiểm tra CORS hoặc API Key)</p>`;
    });
}