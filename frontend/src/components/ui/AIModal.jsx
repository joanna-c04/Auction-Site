import React, { useState, useEffect } from "react";
import { Modal, Spinner } from "react-bootstrap";
import {
  assignAuctionToExpertWithAI,
  getAllExperts,
} from "../../utils/expertAssignment";
import * as styles from "./AIModal.module.css";

const AIModal = ({ show, onClose, auctionId, auctionCategory }) => {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const handleAIAssignmentRequest = async () => {
    try {
      const result = await assignAuctionToExpertWithAI(
        auctionId,
        auctionCategory
      );
      console.log(result.message);
      setMessage(result.message);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching experts:", err);
      setError("Error assigning item to expert with AI. Please try again.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) {
      setTimeout(() => {
        getAllExperts();
        handleAIAssignmentRequest();
      }, "2000");
    }
  }, [show]);

  const onHide = () => {
    onClose();
    setError("");
    setMessage("");
    setLoading(true);
  };
  return (
    <Modal show={show} onHide={onHide} dialogClassName={styles.customModal}>
      <Modal.Header closeButton className={styles.modalHeader}>
        <Modal.Title className={styles.modalTitle}>
          Assign Auction to Expert With AI{" "}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {loading ? (
          <Spinner size={80} />
        ) : (
          <>
            {message && <div> {message} </div>}
            {error && <div className={styles.errorMessage}>{error}</div>}
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default AIModal;
