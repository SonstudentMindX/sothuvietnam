
const AMBEE_API_KEY = "c8d936a9c6d652b9f8fabe2eb8504dd41b7aaca0ea45da841d67956e64b9ebbd"; 
const TARGET_CITY = "Hanoi"; // Thành phố mặc định cho dữ liệu City-based (Ví dụ: AQI)
const TARGET_LAT = 21.0285;  // Vĩ độ mặc định (Location Services)
const TARGET_LON = 105.8542; // Kinh độ mặc định (Location Services)

// Base URLs cho các API khác nhau
const AMBEE_CITY_URL = " https://api.ambeedata.com/latest/by-lat-lng?lat=12&lng=77"; // Air Quality
const AMBEE_POLLEN_URL = " https://api.ambeedata.com/latest/pollen/by-lat-lng?lat=41.3874&lng=2.1686"; // Pollen
const AMBEE_FIRE_URL = " https://api.ambeedata.com/fire/latest/by-lat-lng?lat=36.2734752809624&lng=-106.7050318"; // Wildfire
const AMBEE_WEATHER_URL = " https://api.ambeedata.com/weather/latest/by-lat-lng?lat=12&lng=77"; // Weather
const AMBEE_DISASTER_URL = "https://api.ambeedata.com/disasters/latest/by-lat-lng?lat=-15.76166996&lng=-72.48771045489497&limit=1&page=1"; // Natural Disaster

// ===========================================
// HÀM TIỆN ÍCH CHUNG
// ===========================================

// Hàm fetch chung có Header (Ambee API yêu cầu x-api-key)
async function fetchAmbeeData(url) {
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'x-api-key': AMBEE_API_KEY, 
            'Content-type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`Lỗi API: ${response.status}. Kiểm tra API Key.`);
    }
    return response.json();
}

// Hàm hỗ trợ để tạo thẻ hiển thị dữ liệu
function createDataCard(title, value, unit, color, location_id, topic) {
    return `
        <div class="movie-card data-summary-card" 
             onclick="window.location.href='./info.html?location=${encodeURIComponent(location_id)}&topic=${encodeURIComponent(topic)}'">
            <h4 title="${title}">${title}</h4>
            <p class="data-value" style="color: ${color};">${value} ${unit}</p>
        </div>
    `;
}

// ===========================================
// 2. CÁC HÀM TẢI DỮ LIỆU CỤ THỂ
// ===========================================

// Danh mục 1a: Natural Disaster Alerts (Gộp vào Active Alerts)
async function loadNaturalDisasterAlerts(lat, lon) {
    const endpoint = `${AMBEE_DISASTER_URL}?lat=${lat}&lon=${lon}`;
    const container = document.getElementById("now-playing"); 
    
    // Thêm placeholder để hiển thị trạng thái tải
    container.innerHTML = '<p id="loading-disaster">Đang tải cảnh báo Thảm họa...</p>' + container.innerHTML; 

    try {
        const data = await fetchAmbeeData(endpoint);
        
        const loadingPlaceholder = document.getElementById("loading-disaster");
        if (loadingPlaceholder) loadingPlaceholder.remove(); // Xóa placeholder

        const loc_id = `${lat},${lon}`;
        
        if (data.status === 'success' && data.data.length > 0) {
            
            const activeDisasters = data.data.filter(d => d.status === 'Active');
            const disasterCount = activeDisasters.length;
            
            let displayValue = 'None Active';
            let color = 'green';
            
            if (disasterCount > 0) {
                // Lấy thảm họa nghiêm trọng nhất để hiển thị
                const mostSevere = activeDisasters.sort((a, b) => b.severity - a.severity)[0]; 
                displayValue = mostSevere.title;
                color = 'red';
            }
            
            // Thêm thẻ cảnh báo Thảm họa vào đầu container
            container.innerHTML = createDataCard(
                'Thảm họa đang hoạt động', 
                displayValue, 
                '', 
                color,
                loc_id,
                'natural_disaster'
            ) + container.innerHTML; 

        } else {
             // Thêm thẻ "None Active"
             container.innerHTML = createDataCard(
                'Thảm họa đang hoạt động', 
                'None Active', 
                '', 
                'green',
                loc_id,
                'natural_disaster'
            ) + container.innerHTML; 
        }
    } catch (error) {
        const loadingPlaceholder = document.getElementById("loading-disaster");
        if (loadingPlaceholder) loadingPlaceholder.remove(); 
        container.innerHTML = `<p>Lỗi tải Thảm họa: ${error.message}</p>` + container.innerHTML; 
    }
}


// Danh mục 1b: Air Quality Alerts (Gộp vào Active Alerts)
async function loadAirQualityAlerts(city) {
    const endpoint = `${AMBEE_CITY_URL}?city=${encodeURIComponent(city)}`;
    const container = document.getElementById("now-playing"); 
    
    // Thêm placeholder tạm thời
    container.innerHTML += '<p id="loading-aqi">Đang tải AQI...</p>';

    try {
        const data = await fetchAmbeeData(endpoint);
        const loadingPlaceholder = document.getElementById("loading-aqi");
        if (loadingPlaceholder) loadingPlaceholder.remove(); // Xóa placeholder

        if (data.status === 'success' && data.data.length > 0) {
            const aqi = data.data[0].aqi;
            const color = (aqi > 150) ? 'red' : (aqi > 100) ? 'orange' : 'green';
            
            container.innerHTML += createDataCard( // Dùng += để thêm vào cuối
                'AQI Khẩn cấp', 
                aqi, 
                'AQI', 
                color,
                city,
                'air_quality'
            );
        } else {
             container.innerHTML += '<p>Không có dữ liệu AQI.</p>';
        }
    } catch (error) {
        const loadingPlaceholder = document.getElementById("loading-aqi");
        if (loadingPlaceholder) loadingPlaceholder.remove(); // Xóa placeholder
        container.innerHTML += `<p>Lỗi tải AQI: ${error.message}</p>`;
    }
}


// Danh mục 2: Trending Environmental Events (Pollen)
async function loadPollenForecast(lat, lon) {
    const endpoint = `${AMBEE_POLLEN_URL}?lat=${lat}&lon=${lon}`;
    const container = document.getElementById("popular"); 
    container.innerHTML = '<p>Đang tải Phấn hoa...</p>';

    try {
        const data = await fetchAmbeeData(endpoint);
        if (data.status === 'success' && data.data.length > 0) {
            const pollenData = data.data[0].pollen;
            const totalIndex = Math.round((pollenData.tree.index + pollenData.weed.index) / 2);
            const level = (totalIndex > 6) ? 'High' : (totalIndex > 3) ? 'Moderate' : 'Low';
            const color = (level === 'High') ? 'red' : (level === 'Moderate') ? 'yellow' : 'green';
            
            container.innerHTML = createDataCard(
                'Chỉ số Phấn hoa', 
                level, 
                `(${totalIndex})`, 
                color,
                `${lat},${lon}`,
                'pollen'
            );
        } else {
             container.innerHTML = '<p>Không có dữ liệu Phấn hoa.</p>';
        }
    } catch (error) {
        container.innerHTML = `<p>Lỗi tải Phấn hoa: ${error.message}</p>`;
    }
}


// Danh mục 3: Top Severity Ratings (Wildfire Risk)
async function loadWildfireRisk(lat, lon) {
    const endpoint = `${AMBEE_FIRE_URL}?lat=${lat}&lon=${lon}`;
    const container = document.getElementById("top-rated"); 
    container.innerHTML = '<p>Đang tải Rủi ro Cháy rừng...</p>';

    try {
        const data = await fetchAmbeeData(endpoint);
        if (data.status === 'success' && data.data.length > 0) {
             const firePoints = data.data.length;
             const risk = (firePoints > 5) ? 'EXTREME' : (firePoints > 1) ? 'High' : 'Low';
             const color = (risk === 'EXTREME') ? 'red' : (risk === 'High') ? 'orange' : 'green';

            container.innerHTML = createDataCard(
                'Rủi ro Cháy rừng', 
                risk, 
                'points', 
                color,
                `${lat},${lon}`,
                'wildfire'
            );
        } else {
             container.innerHTML = '<p>Không phát hiện điểm nóng Cháy rừng.</p>';
        }
    } catch (error) {
        container.innerHTML = `<p>Lỗi tải Cháy rừng: ${error.message}</p>`;
    }
}


// Danh mục 4: Future Forecasts & Risks (Weather)
async function loadWeatherForecast(lat, lon) {
    const endpoint = `${AMBEE_WEATHER_URL}?lat=${lat}&lon=${lon}`;
    const container = document.getElementById("upcoming"); 
    container.innerHTML = '<p>Đang tải Dự báo Thời tiết...</p>';

    try {
        const data = await fetchAmbeeData(endpoint);
        if (data.status === 'success' && data.data.length > 0) {
            const tomorrow = data.data[1]; 
            const temp = Math.round(tomorrow.max_temp_c);
            const forecast = tomorrow.summary;

            let risk = "Low Risk";
            let color = 'green';
            if (forecast.toLowerCase().includes('rain') || temp > 35) {
                risk = "Moderate Risk";
                color = 'orange';
            }
            if (forecast.toLowerCase().includes('storm') || forecast.toLowerCase().includes('severe')) {
                risk = "High Risk";
                color = 'red';
            }

            container.innerHTML = createDataCard(
                'Rủi ro Thời tiết ngày mai', 
                `${temp}°C`, 
                `(${risk})`, 
                color,
                `${lat},${lon}`,
                'weather'
            );
        } else {
             container.innerHTML = '<p>Không có dữ liệu Dự báo.</p>';
        }
    } catch (error) {
        container.innerHTML = `<p>Lỗi tải Dự báo: ${error.message}</p>`;
    }
}


// ===========================================
// 3. KHỞI CHẠY CHÍNH
// ===========================================

document.addEventListener("DOMContentLoaded", () => {
    // ACTIVE ALERTS (NOW): Gộp Thảm họa (lat/lon) và AQI (city)
    loadNaturalDisasterAlerts(TARGET_LAT, TARGET_LON); 
    loadAirQualityAlerts(TARGET_CITY); 
    
    // Các danh mục còn lại sử dụng tọa độ (Location Services)
    loadPollenForecast(TARGET_LAT, TARGET_LON); 
    loadWildfireRisk(TARGET_LAT, TARGET_LON); 
    loadWeatherForecast(TARGET_LAT, TARGET_LON); 
});