import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { AuthContext } from "../context/AuthContext";
import NotificationsList from "../components/features/NotificationsList";
import { fetchUserProfile } from "../utils/userData";
import {
  IoPersonCircleSharp,
  IoSettingsOutline,
  IoNotificationsOutline,
  IoTimeOutline,
  IoDocumentTextOutline,
} from "react-icons/io5";
import { Button } from "react-bootstrap";
import * as styles from "./Profile.module.css";
import AuctionList from "../components/layout/AuctionList";
import PayNowButton from "../components/ui/PayNowButton";
import { fetchAuctions } from "../utils/auctionService";

function Profile() {
  const { username } = useParams(); // Get username from URL
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myAuctions, setMyAuctions] = useState([]);
  const [wonAuctions, setWonAuctions] = useState([]);
  const [purchasedAuctions, setPurchasedAuctions] = useState([]);

  useEffect(() => {
    const getUserProfile = async () => {
      try {
        const userProfile = await fetchUserProfile(username);
        setProfileUser(userProfile);
        setLoading(false);
      } catch (error) {
        setError(error.message);
        setLoading(false);
      }
    };

    getUserProfile();
  }, [username]);

  useEffect(() => {
    const fetchWonAuctions = async () => {
      console.log("Fetching won auctions for user:", user?.id);
      await fetchAuctions(setWonAuctions, null, "PENDING", null, user?.id);
    };

    if (user) {
      fetchWonAuctions();
    }
  }, [user]);

  useEffect(() => {
    const fetchPurchasedAuctions = async () => {
      console.log("Fetching purchased auctions for user:", user?.id);
      await fetchAuctions(
        setPurchasedAuctions,
        null,
        "COMPLETED",
        null,
        user?.id
      );
    };

    if (user) {
      fetchPurchasedAuctions();
    }
  }, [user]);

  useEffect(() => {
    const fetchMyAuctions = async () => {
      console.log("Fetching active auctions for user:", profileUser?.id);
      await fetchAuctions(setMyAuctions, null, "ACTIVE", null, profileUser?.id);
    };

    if (profileUser) {
      fetchMyAuctions();
    }
  }, [profileUser]);

  if (loading) return <h2>Loading...</h2>;

  return (
    <div className={`${styles.container}`}>
      {error ? (
        <h2 style={{ color: "red" }}>❌ {error}</h2>
      ) : (
        <>
          <div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IoPersonCircleSharp size={200} />
              <h1>{profileUser?.username || "Unknown User"}</h1>

              {/* TEST: Display a message based on whether the profile belongs to the current user */}
              {user && user.username === username ? (
                <p className="my-3" style={{ color: "green" }}>
                  ✅ This is YOUR profile page
                </p>
              ) : (
                <p style={{ color: "red" }}>❌ This is NOT your profile page</p>
              )}

              <div
                className="my-3"
                style={{
                  width: "75%",
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-evenly",
                }}
              >
                <p>
                  <strong>Role: </strong>
                  {profileUser?.role}{" "}
                </p>
                <div style={{ borderLeft: "2px solid", height: "3.5vh" }}></div>
                <p>
                  <strong>Email: </strong>
                  {profileUser?.email || "No email available"}{" "}
                </p>
                <div style={{ borderLeft: "2px solid", height: "3.5vh" }}></div>
                <p>
                  <strong>Items Bought: </strong>0
                </p>
                <div style={{ borderLeft: "2px solid", height: "3.5vh" }}></div>
                <p>
                  <strong>Items Sold: </strong>0
                </p>
              </div>
            </div>

            {user && user.username === username && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <div className={styles.buttonGroup}>
                  <Button
                    className={styles.responsiveButton}
                    onClick={() => navigate(`/notifications`)}
                  >
                    <IoNotificationsOutline className="me-2" size={22} />
                    Notifications
                  </Button>
                  <Button
                    className={styles.responsiveButton}
                    onClick={() => navigate(`/edit-profile`)}
                  >
                    <IoSettingsOutline className="me-2" size={22} />
                    Settings
                  </Button>

                  {/* Display additional buttons for expert users */}
                  {profileUser?.role == "expert" && (
                    <>
                      <Button
                        className={styles.responsiveButton}
                        onClick={() => navigate("/availabilities")}
                      >
                        <IoSettingsOutline className="me-2" size={22} />
                        Edit Availabilities
                      </Button>
                      <Button
                        className={styles.responsiveButton}
                        onClick={() => navigate("/expertise")}
                      >
                        <IoSettingsOutline className="me-2" size={22} />
                        Edit Expertise
                      </Button>
                    </>
                  )}

                  {/* Display additional buttons for manager users */}
                  {profileUser?.role == "manager" && (
                    <div className={styles.buttonGroup}>
                      <Button
                        className={styles.responsiveButton}
                        onClick={() => navigate("/store-settings")}
                      >
                        <IoSettingsOutline className="me-2" size={22} />
                        Store Settings
                      </Button>
                      <Button
                        className={styles.responsiveButton}
                        onClick={() => navigate("/site-statistics")}
                      >
                        <IoSettingsOutline className="me-2" size={22} />
                        Site Statistics
                      </Button>
                      <Button
                        className={styles.responsiveButton}
                        onClick={() => navigate("/edit-roles")}
                      >
                        <IoSettingsOutline className="me-2" size={22} />
                        Edit Roles
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <hr />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AuctionList auctions={myAuctions} title="Selling" />
          </div>

          {/* Private display for user */}
          {user && user.username === username && (
            <>
              <hr />

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AuctionList
                  auctions={wonAuctions}
                  title="Awaiting Payment"
                  customButtons={(auction) => (
                    <PayNowButton auctionID={auction.id} />
                  )}
                />
              </div>

              <hr />

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AuctionList auctions={purchasedAuctions} title="Purchased" />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Profile;
