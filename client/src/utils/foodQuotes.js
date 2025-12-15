// Food-related inspirational quotes for SmartDineAI
const foodQuotes = [
  "Life is easier with AI - let technology guide your taste buds to perfection",
  "Good food is the foundation of genuine happiness",
  "Cooking is love made visible, eating is joy made tangible",
  "Food is not just fuel, it's information that speaks to our genes",
  "The secret ingredient is always love, but AI helps find the perfect recipe",
  "A recipe has no soul, you as the cook must bring soul to the recipe",
  "Food is our common ground, a universal experience that connects us all",
  "Eating is a necessity, but cooking is an art - let AI be your sous chef",
  "The best meals are those shared with the people you love",
  "Food is the thread that weaves through our memories and cultures",
  "A balanced diet is a cookie in each hand - but AI knows the best cookies",
  "Life is too short for bad food - let AI help you find the extraordinary",
  "Food is symbolic of love when words are inadequate",
  "The kitchen is the heart of the home, and AI is your culinary compass",
  "Great food doesn't have to be complicated - just authentic and delicious",
  "Every meal is a chance to nourish your body and soul",
  "Food brings people together on many different levels - let AI enhance the experience",
  "The art of cooking is knowing when to follow tradition and when to innovate",
  "A good meal can turn strangers into friends and friends into family",
  "Food is culture, history, and love served on a plate"
];

// Function to get a random food quote
export const getRandomFoodQuote = () => {
  const randomIndex = Math.floor(Math.random() * foodQuotes.length);
  return foodQuotes[randomIndex];
};

// Function to get a quote that changes every time the component mounts
export const getDynamicFoodQuote = () => {
  return getRandomFoodQuote();
};

export default foodQuotes;