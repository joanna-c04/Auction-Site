import { useState, useEffect } from "react";
import * as styles from "./StoreSettings.module.css";

function StoreSettings() {
  console.log("StoreSettings is rendering...");
  const [listingFee, setListingFee] = useState();
  const [expertFee, setExpertFee] = useState();
  const [listingUpdated, setListingUpdated] = useState(false);
  const [expertUpdated, setExpertUpdated] = useState(false);

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/getFees", {
          redirect: "manual",
        });
        if (!response.ok) {
          throw new Error("Fetch Fees Failed");
        }
        const data = await response.json();
        setListingFee(data.fees.listingFee);
        setExpertFee(data.fees.expertFee);
      } catch (error) {
        console.error("Error fetching fees:", error);
      }
    };
    fetchFees();
  }, []);

  const handleUpdateListing = async (listingFee) => {
    try {
      const response = await fetch("http://localhost:5000/api/editListingFee", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newListing: listingFee }),
      });
      if (!response.ok) {
        throw new Error("Error updating listingFee");
      }
      setListingUpdated(true);
      setTimeout(() => setListingUpdated(false), 3000);
    } catch (error) {
      console.error("Error updating listingFee:", error);
    }
  };

  const handleUpdateExpert = async (expertFee) => {
    try {
      const response = await fetch("http://localhost:5000/api/editExpertFee", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newExpert: expertFee }),
      });
      if (!response.ok) {
        throw new Error("Error updating expertFee");
      }
      setExpertUpdated(true);
      setTimeout(() => setExpertUpdated(false), 3000);
    } catch (error) {
      console.error("Error updating expertFee:", error);
    }
  };

  return (
    <div className={`${styles.container}`}>
      <h2 className={`${styles.heading}`}>Store Settings</h2>
      <div className="container-fluid">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUpdateListing(listingFee);
          }}
        >
          <p className={`${styles.label}`}>Listing Fee</p>
          <div className={styles.inputGroup}>
            <input
              type="number"
              value={listingFee}
              onChange={(e) => setListingFee(e.target.value)}
              step="0.1"
            />
            <button type="submit">Change</button>
          </div>
          {listingUpdated && (
            <p className={styles.successMessage}>
              Listing fee updated successfully!
            </p>
          )}
        </form>
      </div>
      <div className="container-fluid">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUpdateExpert(expertFee);
          }}
        >
          <p className={`${styles.label}`}>Expert Fee</p>
          <div className={styles.inputGroup}>
            <input
              type="number"
              value={expertFee}
              onChange={(e) => setExpertFee(e.target.value)}
              step="0.1"
            />
            <button type="submit">Change</button>
          </div>
          {expertUpdated && (
            <p className={styles.successMessage}>
              Expert fee updated successfully!
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default StoreSettings;
