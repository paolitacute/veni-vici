import React, { useState } from 'react';
import './App.css';

function App() {
  const [currentCat, setCurrentCat] = useState(null);
  const [banList, setBanList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Function to handle fetching the API and checking against the ban list
  const discoverCat = async () => {
    setLoading(true);
    let newCatData = null;

    try {
      // Fetch 10 cats in a single request to increase the odds of getting breed data attached
      const response = await fetch('https://api.thecatapi.com/v1/images/search?limit=10&has_breeds=1');
      const data = await response.json();

      // Search through the 10 results for one that has breed data AND isn't banned
      for (let i = 0; i < data.length; i++) {
        const cat = data[i];
        
        // Ensure the API returned a cat with breed information
        if (cat && cat.breeds && cat.breeds.length > 0) {
          const breed = cat.breeds[0];
          
          // The three attributes we are tracking
          const catAttributes = [breed.name, breed.origin, `${breed.life_span} years`];
          
          // Check if any of these attributes exist in the user's ban list
          const hasBannedAttribute = catAttributes.some(attr => banList.includes(attr));

          if (!hasBannedAttribute) {
            newCatData = {
              url: cat.url,
              name: breed.name,
              origin: breed.origin,
              lifeSpan: `${breed.life_span} years`
            };
            break; // We found a valid cat, stop checking the rest of the array
          }
        }
      }
    } catch (error) {
      console.error("Error fetching cat data:", error);
    }

    if (newCatData) {
      setCurrentCat(newCatData);
    } else {
      alert("We couldn't find a valid cat from the API! Please click discover again.");
    }
    
    setLoading(false);
  };

  // Add an attribute to the ban list[cite: 1]
  const handleBanAttribute = (attribute) => {
    if (!banList.includes(attribute)) {
      setBanList([...banList, attribute]);
    }
  };

  // Remove an attribute from the ban list[cite: 1]
  const handleRemoveBan = (attribute) => {
    setBanList(banList.filter(item => item !== attribute));
  };

  return (
    <div className="app-container">
      <main className="main-content">
        <h1>Veni Vici!</h1>
        <p>Discover cats from your wildest dreams! 😻</p>
        
        <div className="discover-section">
          {currentCat ? (
            <div className="cat-card">
              <h2>{currentCat.name}</h2>
              <div className="attributes">
                {/* Clicking on a displayed value adds it to the ban list[cite: 1] */}
                <button onClick={() => handleBanAttribute(currentCat.name)} className="attribute-btn">
                  {currentCat.name}
                </button>
                <button onClick={() => handleBanAttribute(currentCat.origin)} className="attribute-btn">
                  {currentCat.origin}
                </button>
                <button onClick={() => handleBanAttribute(currentCat.lifeSpan)} className="attribute-btn">
                  {currentCat.lifeSpan}
                </button>
              </div>
              <img src={currentCat.url} alt="A cute cat" className="cat-image" />
            </div>
          ) : (
            <p>Click discover to find your first cat!</p>
          )}
          
          <button onClick={discoverCat} disabled={loading} className="discover-btn">
            {loading ? 'Searching...' : '🔀 Discover!'}
          </button>
        </div>
      </main>

      <aside className="sidebar">
        <h2>Ban List</h2>
        <p>Select an attribute in your listing to ban it</p>
        <div className="banned-items">
          {banList.map((item, index) => (
            <button 
              key={index} 
              onClick={() => handleRemoveBan(item)} 
              className="banned-btn"
            >
              {item}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default App;