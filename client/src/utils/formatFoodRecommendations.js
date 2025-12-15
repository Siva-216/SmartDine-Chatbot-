export const formatFoodRecommendations = (text, recommendation = null) => {
  // If we have structured recommendation data, use it
  if (recommendation && recommendation.foodName) {
    let formattedHtml = `<div class="food-recommendations">`;
    
    formattedHtml += `
      <div class="food-item featured">
        <div class="food-header">
          <h4 class="food-name">🍽️ ${recommendation.foodName}</h4>
          <span class="food-price">₹${recommendation.price}</span>
        </div>
        <div class="restaurant-info">
          <span class="restaurant-name">📍 ${recommendation.restaurant}</span>
        </div>
        ${recommendation.reason && recommendation.reason.length > 0 ? `
          <div class="recommendation-reasons">
            <h5>Why this recommendation?</h5>
            <ul class="reason-list">
              ${recommendation.reason.map(reason => `<li>✓ ${reason}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `;
    
    formattedHtml += `</div>`;
    
    // Add the raw text below if available
    if (text && text.trim()) {
      formattedHtml += `<div class="additional-info">${formatRawText(text)}</div>`;
    }
    
    return formattedHtml;
  }
  
  // Fallback to original formatting
  return formatRawText(text);
};

function formatRawText(text) {
  if (!text.includes('food recommendations') && !text.includes('₹')) {
    return text;
  }

  const lines = text.split('\n').filter(line => line.trim());
  let formattedHtml = '';
  let isRecommendationSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.toLowerCase().includes('food recommendations')) {
      formattedHtml += `<div class="food-recommendations">`;
      formattedHtml += `<h3>${line}</h3>`;
      isRecommendationSection = true;
      continue;
    }

    if (isRecommendationSection && /^\d+\./.test(line) && line.includes('₹')) {
      const match = line.match(/^(\d+)\.\s*(.+?)\s*\(₹([\d.]+)\)\s*from\s*(.+?)\s*\((.+?)\)$/);
      
      if (match) {
        const [, number, foodName, price, restaurantName, category] = match;
        
        let description = '';
        if (i + 1 < lines.length && !/^\d+\./.test(lines[i + 1].trim())) {
          description = lines[i + 1].trim();
          i++;
        }

        formattedHtml += `
          <div class="food-item">
            <div class="food-number">${number}</div>
            <div class="food-header">
              <h4 class="food-name">${foodName}</h4>
              <span class="food-price">₹${price}</span>
            </div>
            <div class="restaurant-info">
              <span class="restaurant-name">${restaurantName}</span>
              <span class="price-category">${category}</span>
            </div>
            ${description ? `<p class="food-description">${description}</p>` : ''}
          </div>
        `;
      }
    } else if (isRecommendationSection && line === '') {
      continue;
    } else if (isRecommendationSection && !/^\d+\./.test(line)) {
      formattedHtml += `</div>`;
      isRecommendationSection = false;
      formattedHtml += `<p>${line}</p>`;
    } else if (!isRecommendationSection) {
      formattedHtml += `<p>${line}</p>`;
    }
  }

  if (isRecommendationSection) {
    formattedHtml += `</div>`;
  }

  return formattedHtml || text;
}