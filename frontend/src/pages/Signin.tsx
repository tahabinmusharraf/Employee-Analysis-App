import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authcontext";

const Signin = () => {
  const navigate = useNavigate();
  const { login, setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("http://localhost:3222/auth/signin", {
        email,
        password,
      });
      login(response.data.access_token);

      const userResponse = await axios.get("http://localhost:3222/user/getme", {
        headers: {
          Authorization: `Bearer ${response.data.access_token}`,
        },
      });

      const user = userResponse.data;
      setUser(user);
      console.log(user.role);

      switch (user.role) {
        case "ADMIN":
          navigate("/admin");
          break;
        case "TEAM_LEAD":
          navigate("/teamlead");
          break;
        case "EMPLOYEE":
          navigate("/employee");
          break;
        default:
          navigate("/");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        setError(error.response.data.message || "Invalid password or email");
      } else {
        setError("Something went wrong. Please try again later");
      }
    }
  };

  return (
    <div className="signin-page text-light d-flex align-items-center justify-content-center min-vh-100 width-100%">
      <div
        className="card"
        style={{
          maxWidth: "400px",
          width: "100%",
        }}
      >
        <div className="card-body mb-4">
          <h3 className="card-title text-center mt-2 mb-4">Sign In</h3>

          {/* Show error if signin fails */}
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* email */}
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="abc@gmail.com"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* password */}
            <div className="mb-3">
              <label htmlFor="Passowrd" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {/* Sign In Button */}
            <button className="btn btn-dark mx-auto d-block w-50 mb-4">
              Sign In
            </button>
          </form>

          {/* Forgot password */}
          <div className="text-center">
            <a href="" className="text-decoration-none">
              Forgot password?
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signin;
