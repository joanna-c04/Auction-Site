import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";
import { fetchRoles } from "../utils/userData";
import RolesTable from "../components/features/RolesTable";
import * as styles from "./EditRoles.module.css";

function EditRoles() {
  const { user } = useContext(AuthContext);
  const [users, setRoles] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoles(setRoles);
    setLoading(false);
  }, []);

  if (loading) return <h2>Loading...</h2>;
  if (error) return <h2 style={{ color: "red" }}>❌ {error}</h2>;

  return (
    <div className={`${styles.container}`}>
      {user.role === "manager" ? (
        <>
          <h1 className={`${styles.heading}`}>Edit Roles:</h1>
          <RolesTable users={users} setRoles={setRoles} />
        </>
      ) : (
        <h2>❌ Bad Permissions</h2>
      )}
    </div>
  );
}

export default EditRoles;
