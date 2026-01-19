import { Routes, Route } from "react-router-dom";
import Home from '../src/pages/Home';
import LoginPage from '../src/pages/login';

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </>
  );
}

export default App;
