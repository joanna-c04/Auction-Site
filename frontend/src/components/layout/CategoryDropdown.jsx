import { useEffect, useState } from "react";
import { NavDropdown } from "react-bootstrap";
import { Link } from "react-router";
import { formatLabel, getCategories } from "../../utils/categoryService";

function CategoryDropdown({ className }) {
  const [categories, setCategories] = useState([]); // State to hold list of categories

  useEffect(() => {
    getCategories(setCategories);
  }, []);

  // Create URL-friendly slug from category name
  const createSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  };

  return (
    // Render each category as a dropdown item linking to its slug
    <NavDropdown title="Buy" id="buy-dropdown" className={className}>
      {categories.map((category) => (
        <NavDropdown.Item
          key={category.id}
          as={Link}
          to={`/buy/${createSlug(category.name)}`}
        >
          {formatLabel(category.name)}
        </NavDropdown.Item>
      ))}
    </NavDropdown>
  );
}

export default CategoryDropdown;
