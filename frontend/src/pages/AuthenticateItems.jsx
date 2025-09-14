import React, { useEffect, useState, useContext } from "react";
import {
  fetchAuthRequests,
  handleApprove,
  handleReject,
} from "../utils/itemAuthService";
import ExpertAssignmentModal from "../components/ui/ExpertAssignmentModal";
import AIModal from "../components/ui/AIModal";
import { AuthContext } from "../context/AuthContext";
import * as styles from "./AuthenticateItems.module.css";

const AuthenticateItems = () => {
  const [pendingManagerAssignment, setPendingManagerAssignment] = useState([]);
  const [pendingExpertApproval, setPendingExpertApproval] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [rejectedRequests, setRejectedRequests] = useState([]);
  const [category, setCategory] = useState("");
  const [auctionId, setAuctionId] = useState("");
  const [expertId, setExpertId] = useState("");
  const [showExpertModal, setShowExpertModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const getAuthRequests = async () => {
      try {
        const data = await fetchAuthRequests();
        // Filter the data into different status categories
        let pendingManager = [];
        let pendingExpertApproval = [];
        let approved = [];
        let rejected = [];
        if (user?.role === "manager") {
          pendingManager = data.filter(
            (request) => request.status === "pending_manager_assignment"
          );
          pendingExpertApproval = data.filter(
            (request) => request.status === "pending_expert_approval"
          );
          approved = data.filter((request) => request.status === "approved");
          rejected = data.filter((request) => request.status === "rejected");
        } else if (user?.role === "expert") {
          console.log("user.id", user?.id);
          pendingExpertApproval = data.filter(
            (request) =>
              request.status === "pending_expert_approval" &&
              request.expert_id === user.id
          );
          approved = data.filter(
            (request) =>
              request.status === "approved" && request.expert_id === user.id
          );
          rejected = data.filter(
            (request) =>
              request.status === "rejected" && request.expert_id === user.id
          );
        }
        setPendingManagerAssignment(pendingManager);
        setPendingExpertApproval(pendingExpertApproval);
        setApprovedRequests(approved);
        setRejectedRequests(rejected);
      } catch (error) {
        console.error("There was an error fetching the auth requests!", error);
      }
    };

    getAuthRequests();
  }, []);

  const handleAIAssignmentRequest = async (itemAuctionId, itemCategory) => {
    setAuctionId(itemAuctionId);
    setCategory(itemCategory);
    setShowAIModal(true);
  };

  const handleAssignmentRequest = async (itemAuctionId, itemCategory) => {
    setAuctionId(itemAuctionId);
    setCategory(itemCategory);
    setShowExpertModal(true);
  };

  const handleApproveRequest = async (id) => {
    try {
      await handleApprove(id);
      // Update the state to reflect the change
      const updatedRequest = pendingExpertApproval.find(
        (request) => request.id === id
      );
      updatedRequest.status = "approved";
      setPendingExpertApproval(
        pendingExpertApproval.filter((request) => request.id !== id)
      );
      setApprovedRequests([...approvedRequests, updatedRequest]);
    } catch (error) {
      console.error("There was an error approving the auth request!", error);
    }
  };

  const handleRejectRequest = async (id) => {
    try {
      await handleReject(id);
      // Update the state to reflect the change
      const updatedRequest = pendingExpertApproval.find(
        (request) => request.id === id
      );
      updatedRequest.status = "rejected";
      setPendingExpertApproval(
        pendingExpertApproval.filter((request) => request.id !== id)
      );
      setRejectedRequests([...rejectedRequests, updatedRequest]);
    } catch (error) {
      console.error("There was an error rejecting the auth request!", error);
    }
  };

  const handleReassignmentRequest = async (itemAuctionId, itemCategory) => {
    setExpertId(user.id);
    setAuctionId(itemAuctionId);
    setCategory(itemCategory);
    setShowExpertModal(true);
  };

  const onCloseModal = () => {
    setShowExpertModal(false);
  };

  const onCloseAIModal = () => {
    setShowAIModal(false);
  };

  const handleExpertAssignment = (auctionId) => {
    // Find the request that was assigned to an expert
    let updatedRequest = pendingManagerAssignment.find(
      (request) => request.auction_id === auctionId
    );

    // If not found in pendingManagerAssignment, check pendingExpertApproval
    if (!updatedRequest) {
      updatedRequest = pendingExpertApproval.find(
        (request) => request.auction_id === auctionId
      );
    }

    // Check if the updatedRequest is found
    if (!updatedRequest) {
      console.error(
        `Request with auction_id ${auctionId} not found in pendingManagerAssignment or pendingExpertApproval`
      );
      return;
    }

    // Update the status of the request
    updatedRequest.status = "pending_expert_approval";

    // Remove the request from the pending manager assignment list if it exists there
    const newPendingManagerAssignment = pendingManagerAssignment.filter(
      (request) => request.auction_id !== auctionId
    );

    // Remove the request from the pending expert approval list if it exists there
    const newPendingExpertApproval = pendingExpertApproval.filter(
      (request) => request.auction_id !== auctionId
    );

    // Add the request to the pending expert approval list
    setPendingManagerAssignment(newPendingManagerAssignment);
    setPendingExpertApproval([...newPendingExpertApproval, updatedRequest]);
  };

  const handleRemoveAuction = (auctionId) => {
    setPendingExpertApproval(
      pendingExpertApproval.filter(
        (request) => request.auction_id !== auctionId
      )
    );
  };

  return (
    <>
      <div className={`${styles.container}`}>
        <h1>Authentication Requests</h1>

        {user?.role === "manager" && (
          <>
            <h2 style={{ marginTop: "2rem" }}>
              Pending Manager Assignment Requests
            </h2>
            {pendingManagerAssignment.length === 0 ? (
              <p style={{ marginTop: "2rem" }}>
                No Pending Manager Assignment Requests
              </p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Auction ID</th>
                    <th className={styles.th}>Category</th>{" "}
                    {/* New Category column */}
                    <th className={styles.th}>Status</th>
                    <th className={styles.th}>Created At</th>
                    <th className={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingManagerAssignment.map((request, index) => (
                    <tr
                      key={request.id}
                      className={index % 2 === 0 ? styles.rowEven : ""}
                    >
                      <td className={styles.td}>{request.auction_id}</td>
                      <td className={styles.td}>{request.category}</td>{" "}
                      {/* New Category column */}
                      <td className={styles.td}>{request.status}</td>
                      <td className={styles.td}>
                        {new Date(request.created_at).toLocaleString()}
                      </td>
                      <td className={styles.td}>
                        <div className={styles.buttonGroup}>
                          <button
                            className={`${styles.actionButton}`}
                            onClick={() =>
                              handleAssignmentRequest(
                                request.auction_id,
                                request.category
                              )
                            }
                          >
                            Assign To Expert
                          </button>
                          <button
                            className={`${styles.actionButton}`}
                            onClick={() =>
                              handleAIAssignmentRequest(
                                request.auction_id,
                                request.category
                              )
                            }
                          >
                            Assign to Expert with AI Algorithm
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        <h2>Pending Expert Approval Requests</h2>
        {pendingExpertApproval.length === 0 ? (
          <p>No Pending Expert Approval Requests</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Auction ID</th>
                <th className={styles.th}>Category</th>{" "}
                {/* New Category column */}
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Created At</th>
                {user?.role === "expert" && (
                  <th className={styles.th}>Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {pendingExpertApproval.map((request, index) => (
                <tr
                  key={request.id}
                  className={index % 2 === 0 ? styles.rowEven : ""}
                >
                  <td className={styles.td}>{request.auction_id}</td>
                  <td className={styles.td}>{request.category}</td>{" "}
                  {/* New Category column */}
                  <td className={styles.td}>{request.status}</td>
                  <td className={styles.td}>
                    {new Date(request.created_at).toLocaleString()}
                  </td>
                  {user?.role === "expert" && (
                    <td className={styles.td}>
                      <button
                        className={`${styles.actionButton} ${styles.approve}`}
                        onClick={() => handleApproveRequest(request.id)}
                      >
                        Approve
                      </button>
                      <button
                        className={`${styles.actionButton} ${styles.reject}`}
                        onClick={() => handleRejectRequest(request.id)}
                        style={{ marginLeft: "8px" }}
                      >
                        Reject
                      </button>
                      <button
                        onClick={() =>
                          handleReassignmentRequest(
                            request.auction_id,
                            request.category
                          )
                        }
                      >
                        Request For Second Opinion
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h2>Approved Requests</h2>
        {approvedRequests.length === 0 ? (
          <p>No Approved Authentication Requests</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Auction ID</th>
                <th className={styles.th}>Category</th>{" "}
                {/* New Category column */}
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Created At</th>
              </tr>
            </thead>
            <tbody>
              {approvedRequests.map((request, index) => (
                <tr
                  key={request.id}
                  className={index % 2 === 0 ? styles.rowEven : ""}
                >
                  <td className={styles.td}>{request.auction_id}</td>
                  <td className={styles.td}>{request.category}</td>{" "}
                  {/* New Category column */}
                  <td className={styles.td}>{request.status}</td>
                  <td className={styles.td}>
                    {new Date(request.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h2>Rejected Requests</h2>
        {rejectedRequests.length === 0 ? (
          <p>No Rejected Authentication Requests</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Auction ID</th>
                <th className={styles.th}>Category</th>{" "}
                {/* New Category column */}
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Created At</th>
              </tr>
            </thead>
            <tbody>
              {rejectedRequests.map((request, index) => (
                <tr
                  key={request.id}
                  className={index % 2 === 0 ? styles.rowEven : ""}
                >
                  <td className={styles.td}>{request.auction_id}</td>
                  <td className={styles.td}>{request.category}</td>{" "}
                  {/* New Category column */}
                  <td className={styles.td}>{request.status}</td>
                  <td className={styles.td}>
                    {new Date(request.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ExpertAssignmentModal
        show={showExpertModal}
        onClose={onCloseModal}
        auctionCategory={category}
        auctionId={auctionId}
        onAssignment={handleExpertAssignment}
        onRemoveAuction={handleRemoveAuction}
      />

      <AIModal
        show={showAIModal}
        onClose={onCloseAIModal}
        auctionId={auctionId}
        auctionCategory={category}
      />
    </>
  );
};

export default AuthenticateItems;
