import { Routes, Route } from "react-router-dom";
import Signin from "./pages/Signin";
import admin from "./components/Dashboard/admin";
import teamlead from "./components/Dashboard/teamlead";
import employee from "./components/Dashboard/employee";
import { StrictMode } from "react";

function App() {
  return (
    <StrictMode>
      <div className="App">
        <Routes>
          <Route path="/" element={Signin()} />
          <Route path="/admin" element={admin()} />
          <Route path="/teamlead" element={teamlead()} />
          <Route path="/employee" element={employee()} />
          {/* <Route path="" element={}/> */}
        </Routes>
      </div>
    </StrictMode>
  );
}

export default App;
