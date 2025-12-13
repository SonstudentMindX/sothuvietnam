const AMBEE_API_KEY = "c8d936a9c6d652b9f8fabe2eb8504dd41b7aaca0ea45da841d67956e64b9ebbd";
const BASE_URL = "https://api.ambeedata.com/latest/by-city"; 
const params = new URLSearchParams(window.location.search)
const city_keyword = params.get("query") || "Bengaluru";
const search_results_container = document.getElementById("search_results");


function fetch_air_quality_info(city) {
    const fetchUrl = `${BASE_URL}?city=${encodeURIComponent(city)}`;
    
    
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
        search_results_container.innerHTML = ''; 

        
        if (data.status === 'success' && data.data.length > 0) {
            const result = data.data[0]; 
            
            
            const aqi = result.aqi;
            const primary_pollutant = result.primary_pollutant;
            const city_name = result.city;
            
            
            search_results_container.innerHTML = `
                <div class="disaster-info-card">
                    <h2>Chất Lượng Không Khí tại ${city_name}</h2>
                    <p>Chỉ số AQI: <span class="aqi-value">${aqi}</span></p>
                    <p>Ô nhiễm chính: ${primary_pollutant || 'N/A'}</p>
                    <p class="description">
                        Hiển thị thông tin môi trường thời gian thực cho thành phố bạn tìm kiếm. 
                        (Ambee API không có danh sách thảm họa như TMDB, nên chúng ta hiển thị AQI).
                    </p>
                    <button class="btn" onclick="open_disaster_info_page('${city_name}')">Xem Chi Tiết</button>
                </div>
            `;
            
        } else {
            search_results_container.innerHTML = `<p>Không tìm thấy dữ liệu môi trường cho thành phố: ${city}. Vui lòng thử lại.</p>`;
        }
    })
    .catch(err => {
        console.error("Lỗi khi fetch dữ liệu Ambee:", err);
        search_results_container.innerHTML = `<p>Đã xảy ra lỗi khi tải dữ liệu: ${err.message}. (Kiểm tra CORS hoặc API Key)</p>`;
    });
}  


function open_disaster_info_page(city) {
    
    window.location.href = `../info.html?city=${encodeURIComponent(city)}`; 
}


if (city_keyword) {
   
    fetch_air_quality_info(city_keyword);
}


function open_movie(id) {
    
    console.warn("Hàm open_movie đã lỗi thời, sử dụng open_disaster_info_page.");
}