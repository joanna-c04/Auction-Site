import { useState, useEffect, useContext } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { ThemeContext } from "../components/ui/ThemeContext";
import * as styles from "./ManagerStats.module.css";

const COLORS_LIGHT = ["#b45f06", "#a47149", "#6b3e26"];
const COLORS_DARK = ["#d1a266", "#c98c42", "	#d9a066"];

const getThisWeek = () => {
  const now = new Date(); //makes new current date
  const year = now.getFullYear(); //gets current year
  const daysIntoYear = (now - new Date(year, 0, 1)) / 86400000; //turns milliseconds into days (no of days into the year)
  const week = Math.ceil(
    (daysIntoYear + new Date(year, 0, 1).getDay() + 1) / 7
  ); //days into + starting day + 1 for zero indexing / 7 = week number
  return `${year}-W${String(week).padStart(2, "0")}`; //returns string in format yyyy-Www
};

function ManagerStats() {
  const { theme } = useContext(ThemeContext);
  const isDarkTheme = theme === "dark";
  const COLORS = isDarkTheme ? COLORS_DARK : COLORS_LIGHT;

  console.log("ManagerStats is rendering...");
  const [weeklyListing, setWeeklyListing] = useState();
  const [weeklyTotal, setWeeklyTotal] = useState();
  const [chartData, setChartData] = useState([]);
  const [selectWeek, setSelectWeek] = useState(getThisWeek());

  const fetchFinances = async (week) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/getStatsWeek/${week}`
      );
      if (!response.ok) {
        throw new Error("Error fetching pie data");
      }
      const data = await response.json();
      setChartData(data);
      setWeeklyListing(data[0].value);
      setWeeklyTotal(data[2].value + data[1].value + data[0].value);
    } catch (error) {
      console.error("Error fetching total:", error);
    }
  };
  useEffect(() => {
    fetchFinances(selectWeek);
  }, [selectWeek]);

  const handleWeekChange = (event) => {
    setSelectWeek(event.target.value);
  };

  return (
    <div className={`${styles.container}`}>
      <h2 className={`${styles.heading}`}>Site Stats</h2>
      <div className={styles.stats}>
        <h2 className={styles.statsTitle}>Select Week</h2>
        <label htmlFor="weekInput" className={styles.label}>
          (e.g: 2025-W09)
        </label>
        <input
          id="weekInput"
          type="week"
          value={selectWeek}
          onChange={handleWeekChange}
        />

        <h2 className={styles.statsTitle}>Site Total Throughput</h2>
        <p className={styles.statValue}>£{weeklyTotal}</p>

        <h2 className={styles.statsTitle}>Total Income</h2>
        <p className={styles.statValue}>£{weeklyListing}</p>
      </div>
      <div>
        <h2 className={styles.pieTitle}>Pie Chart</h2>
        <div className={styles.chartContainer}>
          <PieChart width={1000} height={600}>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={200}
              fill="#D9D9D9"
              label={({ name, value }) => `${name}: £${value}`}
            >
              {chartData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </div>
      </div>
    </div>
  );
}

export default ManagerStats;
