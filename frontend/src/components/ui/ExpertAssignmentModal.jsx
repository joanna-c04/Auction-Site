import React, { useState, useEffect, useContext } from "react";
import { Modal, Button, Table, Dropdown, FormControl } from "react-bootstrap";
import {
  getAllExperts,
  assignAuctionToExpert,
} from "../../utils/expertAssignment";
import { createNotification } from "../../utils/notificationService";
import { AuthContext } from "../../context/AuthContext";
import { formatLabel, getCategories } from "../../utils/categoryService";
import styles from "./ExpertAssignmentModal.module.css"; // Import the CSS module

const ExpertAssignmentModal = ({
  show,
  onClose,
  auctionId,
  auctionCategory,
  onAssignment,
  onRemoveAuction,
}) => {
  const { user } = useContext(AuthContext);
  const [error, setError] = useState("");
  const [experts, setExperts] = useState([]);
  const [selectedExpert, setSelectedExpert] = useState("");
  const [selectedExpertCategories, setSelectedExpertCategories] = useState("");
  const [filterByCategory, setFilterByCategory] = useState(false);
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]); // State to hold list of categories
  const [search, setSearch] = useState("");

  const handleGetExperts = async () => {
    try {
      const result = await getAllExperts();
      const filteredExperts = result.experts.filter(
        (expert) => expert.id !== user.id
      );
      setExperts(filteredExperts);
    } catch (err) {
      console.error("Error fetching experts:", err);
      setError("Error fetching experts. Please try again.");
    }
  };

  useEffect(() => {
    getCategories(setCategories);
    if (show) {
      handleGetExperts();
    }
  }, [show]);

  const onHide = () => {
    setError("");
    setExperts([]);
    setSelectedExpert("");
    setSelectedExpertCategories([]);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedExpertCategories.includes(auctionCategory)) {
      setError(
        "That expert does not have an expertise of the same category as the item. Please try again."
      );
      return;
    }
    try {
      await assignAuctionToExpert(auctionId, selectedExpert);
      await createNotification(
        selectedExpert,
        auctionId,
        "You have been assigned a new authentication request",
        "authentication"
      );
      onAssignment(auctionId);
      onRemoveAuction(auctionId); // Call the callback to remove the auction from the current user's view
      onHide();
    } catch (err) {
      setError("Error assigning auction to Expert. Please try again.");
      console.log(err);
    }
  };

  const toggleSelection = (id, categories) => {
    setSelectedExpert(id);
    setSelectedExpertCategories(categories);
  };

  const getNextAvailability = (availabilities) => {
    if (!availabilities || availabilities.length === 0) return "N/A";
    const nextAvailability = availabilities.reduce((earliest, current) => {
      return new Date(current.start_time) < new Date(earliest.start_time)
        ? current
        : earliest;
    });
    return new Date(nextAvailability.start_time).toLocaleString();
  };

  const renderExpert = (expert) => {
    return (
      <tr key={expert.id}>
        <td>{expert.username}</td>
        <td>{expert.categories.map((item) => formatLabel(item)).join(", ")}</td>
        <td>{getNextAvailability(expert.availabilities)}</td>
        <td>
          <Button
            variant="outline-primary"
            onClick={() => toggleSelection(expert.id, expert.categories)}
            active={selectedExpert === expert.id}
          >
            Select
          </Button>
        </td>
      </tr>
    );
  };

  const filteredExperts = experts.filter((expert) => {
    const categoryMatch = filterByCategory
      ? expert.categories.includes(auctionCategory)
      : category
      ? expert.categories.includes(category)
      : true;

    const searchMatch = search !== "" ? expert.username.includes(search) : true;

    return categoryMatch && searchMatch;
  });

  return (
    <Modal show={show} onHide={onHide} dialogClassName={styles.customModal}>
      <Modal.Header closeButton className={styles.modalHeader}>
        <Modal.Title className={styles.modalTitle}>
          Assign Auction to Expert
        </Modal.Title>
      </Modal.Header>
      {error === "" ? (
        <Modal.Body className={styles.modal}>
          <div className={styles.filterSection}>
            <FormControl
              type="search"
              placeholder="Search By Username"
              className="me-2"
              style={{ width: "60%", height: "fit-content" }}
              aria-label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className={styles.filterButtons}>
              <Dropdown style={{ width: "fit-content" }}>
                <Dropdown.Toggle>Filter Experts By Category</Dropdown.Toggle>

                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => setCategory("")}>
                    {" "}
                    All Categories{" "}
                  </Dropdown.Item>
                  {categories.map((category) => (
                    <Dropdown.Item onClick={() => setCategory(category.name)}>
                      {" "}
                      {formatLabel(category.name)}{" "}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown>
              <Button
                variant="outline-primary"
                onClick={() => setFilterByCategory(!filterByCategory)}
                active={filterByCategory}
                style={{ width: "100%" }}
              >
                Filter By Auction Category
              </Button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <Table striped bordered hover className={styles.table}>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Expertise</th>
                  <th>Next Available</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredExperts.map((expert) => renderExpert(expert))}
              </tbody>
            </Table>
          </form>

          <Button
            disabled={selectedExpertCategories.length == 0}
            onClick={handleSubmit}
            className={styles.button}
          >
            Confirm
          </Button>
        </Modal.Body>
      ) : (
        <Modal.Body className={styles.modal}>
          <div style={{ color: "red" }}>{error}</div>
        </Modal.Body>
      )}
    </Modal>
  );
};

export default ExpertAssignmentModal;
