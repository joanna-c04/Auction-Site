import { fetchCategories } from "./expertSettings";

// Capitalise display label
export const formatLabel = (name) => {
    return name.charAt(0).toUpperCase() + name.slice(1);
};

export const getCategories = async (setCategories) => {
    try {
        const categories = await fetchCategories();
        // Capitalise the first letter and sort alphabetically
        const formatted = categories.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
        setCategories(formatted);
    } catch (error) {
        console.error("Error fetching categories:", error);
    }
};