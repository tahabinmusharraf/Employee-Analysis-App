import { useAuth } from "../context/authcontext";
import axios from "axios";
import { useEffect } from "react";

const Dashboard = () => {
  const { token } = useAuth();

  useEffect(() => {
    const response = axios.get("http://localhost:3222/user/getme", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(response);
  }, []);

  return <div>hello</div>;
};

export default Dashboard;
