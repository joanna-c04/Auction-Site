import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Form, Button } from "react-bootstrap";
import { useNavigate } from "react-router";
import {
  fetchCategories,
  fetchExpertise,
  updateExpertise,
} from "../utils/expertSettings";
import * as styles from "./Expertise.module.css";

const Expertise = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext); // Get the current user from the AuthContext
  const [loading, setLoading] = useState(true); // State to manage loading status
  const [categories, setCategories] = useState([]); // State to store categories
  const [selectedCategories, setSelectedCategories] = useState([]); // State to store selected categories
  const [success, setSuccess] = useState(false); // State to show success message when submitting

  // Fetch categories and expertise data when the component mounts or when the username changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesData = await fetchCategories(); // Fetch categories from the API
        const sorted = categoriesData.sort((a, b) =>
          a.name.localeCompare(b.name)
        ); // Sort category names to be displayed alphabetically
        setCategories(sorted); // Set the fetched categories to state
        const expertiseData = await fetchExpertise(user.username); // Fetch expertise data for the current user
        setSelectedCategories(expertiseData.categoriesOfExpertise); // Set the fetched expertise data to state
        setLoading(false); // Set loading to false after data is fetched
      } catch (err) {
        console.log("Error fetching data", err); // Log any errors
      }
    };
    fetchData();
  }, [user.username]);

  // Handle click event for category checkboxes
  const handleClick = (e) => {
    const id = parseInt(e.target.id); // Get the id of the clicked checkbox
    if (selectedCategories.indexOf(id) > -1) {
      setSelectedCategories((prev) => prev.filter((i) => i !== id)); // Remove the category if it's already selected
    } else {
      setSelectedCategories((prev) => [...new Set([...prev, id])]); // Add the category if it's not selected
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      user_id: user.id, // User ID
      category_ids: selectedCategories, // Selected categories
    };
    try {
      await updateExpertise(data); // Update expertise data via API
      const expertiseData = await fetchExpertise(user.username); // Fetch updated expertise data
      setSelectedCategories(expertiseData.categoriesOfExpertise); // Update state with the new expertise data
      setSuccess(true); // Show success alert
      setTimeout(() => setSuccess(false), 3000); // Hide alert after 3 seconds
    } catch (err) {
      console.log("Error updating categories of expertise", err); // Log any errors
    }
  };

  return (
    <>
      {success && (
        <div className="alert alert-success" role="alert">
          Expertise saved successfully!
        </div>
      )}
      <h2 className={`${styles.title}`}> Select Your Expertise </h2>
      <div className={`${styles.container}`}>
        {loading ? (
          <div>Loading...</div> // Show loading message while data is being fetched
        ) : (
          <Form className={`${styles.form}`}>
            {categories.map((c) => (
              <div key={c.id}>
                <Form.Check
                  type={"checkbox"}
                  id={c.id}
                  label={c.name}
                  onClick={handleClick}
                  defaultChecked={selectedCategories.indexOf(c.id) !== -1} // Check the checkbox if the category is selected
                />
              </div>
            ))}
            <div className={`${styles.buttonGroup}`}>
              <Button variant="primary" type="submit" onClick={handleSubmit}>
                Submit
              </Button>
              <Button
                variant="primary"
                type="submit"
                onClick={() => navigate(`/profile/${user.username}`)}
              >
                Go Back
              </Button>
            </div>
          </Form>
        )}
      </div>
    </>
  );
};

export default Expertise;
