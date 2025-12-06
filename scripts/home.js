
function displayAnimal(animal) {
   
    const container = document.getElementById('animal-list-container'); 

    if (!container) {
        console.error("Lỗi: Không tìm thấy phần tử có ID 'animal-list-container'. Vui lòng kiểm tra lại.");
        return; 
    }
    const animalCard = document.createElement('div');
    animalCard.classList.add('animal-card');

    const nameElement = document.createElement('h3');
    nameElement.textContent = animal.name; 

    const imageElement = document.createElement('img');
    imageElement.src = animal.image; 
    imageElement.alt = 'Ảnh của ' + animal.name; 

    const factElement = document.createElement('p');
    factElement.textContent = 'Sự thật: ' + animal.fact;
    

    animalCard.appendChild(nameElement);
    animalCard.appendChild(imageElement);
    animalCard.appendChild(factElement);
    container.appendChild(animalCard);
}

fetch('https://zoo-animal-api.herokuapp.com/animals/rand')
    .then(response => response.json())
    .then(data => {
        displayAnimal(data); 
    })
    .catch(error => console.error('Error fetching data:', error));