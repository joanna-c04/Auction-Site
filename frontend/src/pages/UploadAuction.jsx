import React, { useState, useContext, useEffect } from "react";
import * as styles from "./UploadAuction.module.css";
import { useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";
import { uploadAuction } from "../utils/auctionService";
import { fetchCategories } from "../utils/expertSettings";

const UploadAuction = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext); // Get the logged-in user from AuthContext
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image_url: "",
    min_price: "",
    duration: "",
    condition: "",
    category: "",
  });
  const [categories, setCategories] = useState([]);
  const [requestAuth, setRequestAuth] = useState(false); // State for the checkbox
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchCategoriesData = async () => {
      const categories = await fetchCategories();
      setCategories(categories);
    };
    fetchCategoriesData();
  }, []);

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Checkbox Change
  const handleCheckboxChange = (e) => {
    setRequestAuth(e.target.checked);
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await uploadAuction(formData, user.id, requestAuth);
    if (result.success) {
      if (result.auctionId) {
        navigate(`/item/${result.auctionId}`);
      }
      setMessage(result.message);
      setFormData({
        title: "",
        description: "",
        image_url: "",
        min_price: "",
        duration: "",
        condition: "",
        category: "",
      });
    } else {
      setMessage(result.message);
    }
  };

  return (
    <div className={`${styles.container}`}>
      <h2 className={`${styles.heading}`}>Create Auction</h2>
      {message && <p className={`${styles.message}`}>{message}</p>}
      {/* Auction Form */}
      <form onSubmit={handleSubmit} className={`${styles.form}`}>
        <label className={`${styles.label}`}>Item Name</label>
        <input
          type="text"
          name="title"
          placeholder="Enter item name"
          value={formData.title}
          onChange={handleChange}
          className={`${styles.input}`}
          required
        />

        <label className={`${styles.label}`}>Description</label>
        <textarea
          name="description"
          placeholder="Describe your item"
          value={formData.description}
          onChange={handleChange}
          className={`${styles.textarea}`}
          required
        />

        <label className={`${styles.label}`}>Condition</label>
        <select
          name="condition"
          value={formData.condition}
          onChange={handleChange}
          className={`${styles.select}`}
          required
        >
          <option value="" disabled>
            Select condition
          </option>
          <option value="mint">Mint</option>
          <option value="new">New</option>
          <option value="like-new">Like New</option>
          <option value="excellent">Excellent</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="poor">Poor</option>
          <option value="refurbished">Refurbished</option>
          <option value="for-parts">For Parts</option>
        </select>

        <label className={`${styles.label}`}>Product Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={(e) =>
            setFormData({
              ...formData,
              category: e.target.value.toLowerCase(),
            })
          }
          className={`${styles.select}`}
          required
        >
          <option value="" disabled>
            Select category
          </option>
          {categories?.map((item) => (
            <option key={item.name} value={item.name.toLowerCase()}>
              {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
            </option>
          ))}
        </select>

        <label className={`${styles.label}`}>Image URL</label>
        <input
          type="text"
          name="image_url"
          placeholder="Paste image link"
          value={formData.image_url}
          onChange={handleChange}
          className={`${styles.input}`}
        />

        <label className={`${styles.label}`}>Starting Price (£)</label>
        <input
          type="number"
          name="min_price"
          placeholder="Enter starting price"
          value={formData.min_price}
          onChange={handleChange}
          className={`${styles.input}`}
          required
        />

        <label className={`${styles.label}`}>Duration (days)</label>
        <input
          type="number"
          name="duration"
          placeholder="Enter duration (1-5 days)"
          value={formData.duration}
          onChange={handleChange}
          className={`${styles.input}`}
          required
        />

        <label className={`${styles.label}`}>
          Request Expert Authentication (5% fee of winning bid if approved)
          <span style={{ marginLeft: "10px" }}>
            <input
              type="checkbox"
              checked={requestAuth}
              onChange={handleCheckboxChange}
            />
          </span>
        </label>

        <div className={`${styles.buttonContainer}`}>
          <button type="submit" className={`${styles.submitButton}`}>
            Submit Auction
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadAuction;
