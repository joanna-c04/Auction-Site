import { Link } from "react-router";

const Unauthorised = () => {
  return (
    <div>
      <h1>403 Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link to="/">Go to Home</Link>
    </div>
  );
};

export default Unauthorised;
