import React, { useState, useContext, useEffect } from "react";
import { format, addDays, startOfWeek, addWeeks } from "date-fns";
import * as styles from "./Availabilities.module.css";
import { Form, Button } from "react-bootstrap";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router";
import { fetchAvailabilities, handleSubmit } from "../utils/expertSettings";

const ExpertAvailability = () => {
  const sunday = addWeeks(startOfWeek(new Date()), 1);
  // Create 12 time slots between 8:00 and 20:00
  const slots = Array.from(
    { length: 12 },
    (_, i) =>
      `${String(8 + i).padStart(2, "0")}:00 - ${String(9 + i).padStart(
        2,
        "0"
      )}:00`
  );
  // Create 7 dates representing the week
  const week = Array.from({ length: 7 }, (_, i) => addDays(sunday, i));

  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState({});
  const [unavailable, setUnavailable] = useState(false);
  const [availabilityBackup, setAvailabilityBackup] = useState({});
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch availability data
  useEffect(() => {
    if (user) {
      fetchAvailabilities(
        user.username,
        setAvailability,
        setLoading,
        setUnavailable
      );
    }
  }, [user]);

  // Toggle availability for a given date and time
  const toggleSlot = (date, slot) => {
    setAvailability((prev) => {
      const formattedDate = format(date, "yyyy-MM-dd");
      const startTime = `${formattedDate}T${slot.split(" - ")[0]}:00`;
      const endTime = `${formattedDate}T${slot.split(" - ")[1]}:00`;
      const slotsForDate = prev[formattedDate] ?? [];
      // Check if time already exists
      const slotIndex = slotsForDate.findIndex(
        (s) => s.start_time === startTime && s.end_time === endTime
      );
      // If already selected, remove it; else add it
      if (slotIndex > -1) {
        return {
          ...prev,
          [formattedDate]: slotsForDate.filter((_, i) => i !== slotIndex),
        };
      } else {
        return {
          ...prev,
          [formattedDate]: [
            ...slotsForDate,
            { start_time: startTime, end_time: endTime },
          ],
        };
      }
    });
  };

  // Check if a slot is currently selected
  const isSlotSelected = (date, slot) => {
    const formattedDate = format(date, "yyyy-MM-dd");
    const startTime = `${formattedDate}T${slot.split(" - ")[0]}:00`;
    const endTime = `${formattedDate}T${slot.split(" - ")[1]}:00`;
    const slotsForDate = availability[formattedDate] ?? [];
    return slotsForDate.some(
      (s) => s.start_time === startTime && s.end_time === endTime
    );
  };

  const handleSaveAvailability = async () => {
    try {
      const dataToSubmit = unavailable ? {} : availability;
      await handleSubmit(
        user,
        dataToSubmit,
        unavailable,
        fetchAvailabilities,
        setAvailability,
        setLoading,
        navigate
      );
    } catch (error) {
      setError(
        "There was an error setting your availability. Please try again later."
      );
    }
  };

  if (!user) {
    return <div>Loading user data...</div>;
  }

  return (
    <div className={styles.container}>
      <h2 className={`${styles.title}`}> Set Your Availabilities </h2>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <Form>
          {error && <div className="alert alert-danger">{error}</div>}
          {/* Horizontal scrollable day cards */}
          <div className={styles.cardScroll}>
            {week.map((date) => (
              <div key={date} className={styles.card}>
                <h4 className={styles.date}>{format(date, "EEE MMM d")}</h4>
                {/* Time slot toggles for the day */}
                <div className={styles.slotList}>
                  {slots.map((slot) => {
                    const isSelected = isSlotSelected(date, slot);
                    return (
                      <label key={slot} className={styles.switchWrapper}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSlot(date, slot)}
                          disabled={unavailable}
                          className={styles.switchInput}
                          aria-checked={isSelected}
                          aria-label={`${slot}: ${
                            isSelected ? "Available" : "Unavailable"
                          }`}
                        />
                        <span
                          className={`${styles.switchTrack} ${
                            isSelected ? styles.available : styles.unavailable
                          }`}
                        >
                          <span className={styles.switchBall}></span>
                        </span>
                        <span className={styles.slotLabel}>
                          {slot}
                          <span className={styles.statusText}>
                            {" "}
                            – {isSelected ? "Available" : "Unavailable"}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Weekly unavailability toggle */}
          <div className={styles.absenceToggle}>
            <Form.Label className={styles.absenceLabel}>
              Weekly Unavailability
            </Form.Label>
            <div className={styles.switchRow}>
              <Form.Check
                type="switch"
                id="unavailable-switch"
                label="Unavailable for the entire week (e.g., vacation or sick leave)"
                onChange={() => {
                  if (!unavailable) {
                    setAvailabilityBackup(availability);
                    setAvailability({});
                  } else {
                    setAvailability(availabilityBackup);
                  }
                  setUnavailable(!unavailable);
                }}
                checked={unavailable}
                className={styles.toggleSwitch}
              />
            </div>
          </div>

          {/* Submit and Go Back buttons */}
          <Button
            onClick={handleSaveAvailability}
            style={{ marginRight: "10px" }}
          >
            Save Availability
          </Button>
          <Button
            variant="primary"
            type="submit"
            onClick={() => navigate(`/profile/${user.username}`)}
          >
            Go Back
          </Button>
        </Form>
      )}
    </div>
  );
};

export default ExpertAvailability;
