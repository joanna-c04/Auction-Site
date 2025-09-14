import React, { useState, useContext } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { AuthContext } from "../../context/AuthContext";
import { placeBid } from "../../utils/bidService";
import styles from "./BidForm.module.css"; // Import the CSS module

const BidForm = ({ show, handleClose, auctionId, highestBid }) => {
  const [bidAmount, setBidAmount] = useState("");
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext); // Consume AuthContext to get the current user

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("You must be logged in to place a bid.");
      return;
    }

    try {
      await placeBid(auctionId, user.id, bidAmount);
      handleClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      dialogClassName={styles.customModal}
    >
      <Modal.Header closeButton className={styles.modalHeader}>
        <Modal.Title className={styles.modalTitle}>
          <strong>Submit Bid</strong>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className={styles.modal}>
        <p>
          <strong>Current Bid:</strong> £{highestBid}
        </p>
        <hr />
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>
              <strong>Bid Amount:</strong>
            </Form.Label>
            <Form.Control
              type="number"
              placeholder="£"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              required
            />
          </Form.Group>
          {error && <p style={{ color: "red" }}>{error}</p>}
          <Button
            variant="primary"
            type="submit"
            className={styles.submitButton}
          >
            Submit Bid
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default BidForm;
