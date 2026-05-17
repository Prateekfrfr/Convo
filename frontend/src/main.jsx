import { createRoot } from 'react-dom/client'
import axios from "axios";

import './index.css'
import App from './App.jsx'
import { BrowserRouter } from "react-router-dom";
import { useAuthStore } from './stores/authStore.js'

axios.defaults.withCredentials = true;

// Initialize auth on app start
useAuthStore.getState().initializeAuth();

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

