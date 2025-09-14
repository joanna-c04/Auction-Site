import API_BASE_URL from '../config';

/**
 * Fetches the list of categories from the API.
 * @returns {Promise<Array>} A promise that resolves to an array of categories.
 * @throws Will throw an error if the network response is not ok.
 */
export const fetchCategories = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/categories`);
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Network response was not ok:', response.status, errorText);
            throw new Error(`Network response was not ok: ${response.status} ${errorText}`);
        }
        return await response.json();
    } catch (err) {
        console.log('Error fetching categories', err);
        throw err;
    }
};

/**
 * Fetches the expertise details for a given username from the API.
 * @param {string} username - The username of the expert.
 * @returns {Promise<Object>} A promise that resolves to the expertise details.
 * @throws Will throw an error if the network response is not ok.
 */
export const fetchExpertise = async (username) => {
    try {
        const params = new URLSearchParams({ username });
        const response = await fetch(`${API_BASE_URL}/api/expertise?${params}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (err) {
        console.log('Error fetching expertise', err);
        throw err;
    }
};

/**
 * Updates the expertise details for an expert.
 * @param {Object} data - The expertise data to be updated.
 * @returns {Promise<Object>} A promise that resolves to the updated expertise details.
 * @throws Will throw an error if the network response is not ok.
 */
export const updateExpertise = async (data) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/expertise`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (err) {
        console.log('Error updating expertise', err);
        throw err;
    }
};

/**
 * Fetches the availability slots for a given username from the API.
 * @param {string} username - The username of the expert.
 * @param {Function} setAvailability - Function to set the availability state.
 * @param {Function} setLoading - Function to set the loading state.
 * @throws Will throw an error if the network response is not ok.
 */
export const fetchAvailabilities = async (username, setAvailability, setLoading, setUnavailable) => {
    const params = new URLSearchParams({ username });
    try {
        const response = await fetch(`${API_BASE_URL}/api/availability?${params}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        const formattedAvailability = data.availability.reduce((acc, slot) => {
            const date = slot.start_time.split('T')[0];
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(slot);
            return acc;
        }, {});
        setAvailability(formattedAvailability);
    } catch (err) {
        console.log('Error fetching availabilities', err);
    } finally {
        setLoading(false);
    }
};

/**
 * Submits the availability slots for an expert.
 * @param {Object} user - The user object containing the username.
 * @param {Object} availability - The availability data to be submitted.
 * @param {boolean} unavailable - Flag indicating if the expert is unavailable.
 * @param {Function} fetchAvailabilities - Function to fetch availabilities after submission.
 * @param {Function} setAvailability - Function to set the availability state.
 * @param {Function} setLoading - Function to set the loading state.
 * @param {Function} navigate - Function to navigate to a different route.
 * @throws Will throw an error if the network response was not ok.
 */
export const handleSubmit = async (user, availability, unavailable, fetchAvailabilities, setAvailability, setLoading, navigate) => {
    try {
        setLoading(true);
        let slotData = [];
        if (!unavailable) {
            slotData = Object.values(availability).flat();
        }

        const data = {
            username: user.username,
            availabilities: unavailable || slotData.length === 0 ? [] : slotData
        };

        const response = await fetch(`${API_BASE_URL}/api/availability`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        await fetchAvailabilities(user.username, setAvailability, () => {});
        alert("Your availability has been updated.");
        navigate(`/profile/${user.username}`);
    } catch (error) {
        console.error("Error setting expert availability: ", error);
        throw error; // Re-throw the error to be handled by the caller
    } finally {
        setLoading(false);
    }
};