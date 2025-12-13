const search_input = document.getElementById("search-input");
const search_button = document.getElementById("search-btn")

function search_disaster(){
   
    let keyword = search_input.value.trim();

    
    if (!keyword){
    
        alert("Hãy nhập tên thảm họa hoặc từ khóa liên quan.")
        return; 
    }
    
  
    window.location.href = `../search.html?query=${encodeURIComponent(keyword)}`;
}


search_button.addEventListener("click", search_disaster);