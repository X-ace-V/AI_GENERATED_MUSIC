module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}', // Ensure this matches your app folder
  ],
  theme: {
    extend: {},
  },
  plugins: [require('@tailwindcss/forms')], // Include the plugin
};
