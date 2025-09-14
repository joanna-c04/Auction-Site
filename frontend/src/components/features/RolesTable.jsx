import React, { useState, useContext } from "react";
import { useNavigate } from "react-router";
import { Table, Button } from "react-bootstrap";
import { changeRole } from "../../utils/userData";
import { AuthContext } from "../../context/AuthContext";
import * as styles from "./RolesTable.module.css";

const RolesTable = ({ users = [], setRoles }) => {
  const navigate = useNavigate();
  const { user: currentUser } = useContext(AuthContext);

  const [roleChange, setRoleChange] = useState({
    user_id: "",
    role: "",
  });

  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e, userId) => {
    setRoleChange({
      user_id: userId,
      role: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await changeRole(roleChange);
    if (result.success) {
      console.log(result.message);
      setRoles((prevUsers) =>
        prevUsers.map((user) =>
          user.user_id === roleChange.user_id
            ? { ...user, role: roleChange.role }
            : user
        )
      );
      setRoleChange({ user_id: "", role: "" });
    }
  };

  // console.log("Current User:", currentUser);
  const filteredUsers = users.filter((user) => user.user_id !== currentUser.id);
  // console.log("Filtered Users:", filteredUsers);

  return (
    <div>
      {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
      <Table bordered className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>User ID</th>
            <th className={styles.th}>Username</th>
            <th className={styles.th}>Roles</th>
            <th className={styles.th}>Change Role</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => (
              <tr key={index}>
                <td className={styles.td}>{user.user_id}</td>
                <td className={styles.td}>{user.username}</td>
                <td className={styles.td}>{user.role}</td>
                <td className={styles.td}>
                  <form onSubmit={handleSubmit}>
                    <div className={styles.roleChangeRow}>
                      <select
                        name="changeRole"
                        onChange={(e) => handleChange(e, user.user_id)}
                      >
                        <option value="">Change Role</option>
                        <option value="user">User</option>
                        <option value="expert">Expert</option>
                        <option value="manager">Manager</option>
                      </select>
                      <button type="submit" className={styles.changeButton}>
                        Change
                      </button>
                    </div>
                  </form>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4">No users.</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default RolesTable;
