import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router";
import { AuthContext } from "../../context/AuthContext";
import {
  Navbar,
  Nav,
  Container,
  Offcanvas,
  Form,
  FormControl,
  Button,
} from "react-bootstrap";
import { IoPersonCircleSharp, IoSearch } from "react-icons/io5";
import * as styles from "./Navbar.module.css";
import { FiMenu } from "react-icons/fi";
import { handleLogout } from "../../utils/userAuthService";
import CategoryDropdown from "./CategoryDropdown";
import { ThemeContext } from "../ui/ThemeContext";
import { FaMoon, FaSun } from "react-icons/fa"; // Icon for theme toggle

function NavigationBar() {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate(); // Initialise navigation between routes
  const [showSidebar, setShowSidebar] = useState(false); // Controls visibility of sidebar
  const [searchTerm, setSearchTerm] = useState(""); // Stores current search query
  const { theme, toggleTheme } = useContext(ThemeContext); // Controls styling theme
  // Handle submission of search form and navigate to results page
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?query=${searchTerm}`);
  };

  // Log user out and redirect to homepage
  const handleLogoutAndRedirect = () => {
    handleLogout(setUser, navigate);
    navigate("/");
  };

  return (
    <Navbar expand="lg" className={`${styles.navbar}`}>
      <Container fluid className="d-flex flex-nowrap align-items-center">
        {/* Styling for mobile sidebar */}
        <div className={`${styles.mobileWrapper}`}>
          <button
            className={`${styles.sidebarToggle}`}
            onClick={() => setShowSidebar(true)}
          >
            <FiMenu />
          </button>
          <Navbar.Brand as={Link} to="/" className={`${styles.title}`}>
            Antique Auctions
          </Navbar.Brand>
        </div>

        <Offcanvas
          show={showSidebar}
          onHide={() => setShowSidebar(false)}
          placement="start"
        >
          <Offcanvas.Header closeButton className={styles.sidebarHeader}>
            <Offcanvas.Title className={styles.sidebarTitle}>
              Antique Auctions
            </Offcanvas.Title>
          </Offcanvas.Header>

          <Offcanvas.Body className={`${styles.sidebar}`}>
            {/* Role based navigation */}
            <Nav className="flex-column">
              {(!user ||
                (user.role !== "expert" && user.role !== "manager")) && (
                <CategoryDropdown
                  className={`${styles.navLink} ${styles.categoryDropdown}`}
                />
              )}

              {user ? (
                <>
                  {user.role === "expert" && (
                    <>
                      <Nav.Link
                        as={Link}
                        to="/authenticate"
                        onClick={() => setShowSidebar(false)}
                      >
                        Item Authentication
                      </Nav.Link>
                      <Nav.Link
                        as={Link}
                        to={`/notifications`}
                        onClick={() => setShowSidebar(false)}
                      >
                        Notifications
                      </Nav.Link>
                    </>
                  )}
                  {user.role === "manager" && (
                    <>
                      <Nav.Link
                        as={Link}
                        to="/authenticate"
                        onClick={() => setShowSidebar(false)}
                      >
                        Item Authentication
                      </Nav.Link>
                      <Nav.Link
                        as={Link}
                        to={`/notifications`}
                        onClick={() => setShowSidebar(false)}
                      >
                        Notifications
                      </Nav.Link>
                      <Nav.Link
                        as={Link}
                        to="/store-settings"
                        onClick={() => setShowSidebar(false)}
                      >
                        Store Settings
                      </Nav.Link>
                      <Nav.Link
                        as={Link}
                        to="/site-statistics"
                        onClick={() => setShowSidebar(false)}
                      >
                        Statistics
                      </Nav.Link>
                    </>
                  )}
                  {user.role !== "expert" && user.role !== "manager" && (
                    <>
                      <Nav.Link
                        as={Link}
                        to="/sell"
                        onClick={() => setShowSidebar(false)}
                      >
                        Sell
                      </Nav.Link>
                      <Nav.Link
                        as={Link}
                        to={`/notifications`}
                        onClick={() => setShowSidebar(false)}
                      >
                        Notifications
                      </Nav.Link>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Nav.Link
                    as={Link}
                    to="/login"
                    onClick={() => setShowSidebar(false)}
                  >
                    Sell
                  </Nav.Link>
                </>
              )}
              {(!user ||
                (user.role !== "expert" && user.role !== "manager")) && (
                // Sidebar search bar - mobile only
                <Form
                  className={`${styles.searchBarSide}`}
                  onSubmit={handleSearchSubmit}
                >
                  <FormControl
                    type="search"
                    placeholder="Search"
                    className="me-2"
                    aria-label="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Button variant="outline-success" type="submit">
                    Search
                  </Button>
                </Form>
              )}

              {/* Theme toggle on side bar */}
              <Button
                variant="outline-secondary"
                onClick={() => {
                  toggleTheme();
                  setShowSidebar(false);
                }}
                style={{
                  border: "none",
                  background: "transparent",
                  display: "flex",
                  alignItems: "center",
                  marginTop: "5%",
                }}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <FaSun size={20} className={`me-2 ${styles.themeIcon}`} />
                ) : (
                  <FaMoon size={20} className={`me-2 ${styles.themeIcon}`} />
                )}
                <span className={styles.toggleLabel}>
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </span>
              </Button>
              {/* Logout button on sidebar - mobile only and if user is logged in */}
              {user && (
                <>
                  <hr />
                  <Nav.Link>
                    <button
                      onClick={() => {
                        setShowSidebar(false);
                        handleLogoutAndRedirect();
                      }}
                    >
                      Logout
                    </button>
                  </Nav.Link>
                </>
              )}
            </Nav>
          </Offcanvas.Body>
        </Offcanvas>

        {/* Main navigation bar for large screens */}
        <Navbar.Collapse id="navbar-nav" className={`${styles.navGroup}`}>
          <Nav className={`${styles.navItems} mx-auto`}>
            {/* Role based navigation */}
            {(!user || (user.role !== "expert" && user.role !== "manager")) && (
              <CategoryDropdown
                className={`${styles.navLink} ${styles.categoryDropdown}`}
              />
            )}

            {user ? (
              <>
                {user.role === "expert" && (
                  <>
                    <Nav.Link
                      as={Link}
                      to="/authenticate"
                      className={`${styles.navLink}`}
                    >
                      Item Authentication
                    </Nav.Link>
                    <Nav.Link
                      as={Link}
                      to={`/notifications`}
                      className={`${styles.navLink}`}
                    >
                      Notifications
                    </Nav.Link>
                  </>
                )}
                {user.role === "manager" && (
                  <>
                    <Nav.Link
                      as={Link}
                      to="/authenticate"
                      className={`${styles.navLink}`}
                    >
                      Item Authentication
                    </Nav.Link>
                    <Nav.Link
                      as={Link}
                      to="/store-settings"
                      className={`${styles.navLink}`}
                    >
                      Store Settings
                    </Nav.Link>
                    <Nav.Link
                      as={Link}
                      to="/site-statistics"
                      className={`${styles.navLink}`}
                    >
                      Statistics
                    </Nav.Link>
                    <Nav.Link
                      as={Link}
                      to={`/notifications`}
                      className={`${styles.navLink}`}
                    >
                      Notifications
                    </Nav.Link>
                  </>
                )}
                {user.role !== "expert" && user.role !== "manager" && (
                  <>
                    <Nav.Link
                      as={Link}
                      to="/sell"
                      className={`${styles.navLink}`}
                    >
                      Sell
                    </Nav.Link>
                    <Nav.Link
                      as={Link}
                      to={`/notifications`}
                      className={`${styles.navLink}`}
                    >
                      Notifications
                    </Nav.Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className={`${styles.navLink}`}>
                  Sell
                </Nav.Link>
              </>
            )}
          </Nav>

          {(!user || (user.role !== "expert" && user.role !== "manager")) && (
            // Search bar for item search
            <Form
              className={`${styles.searchBar}`}
              onSubmit={handleSearchSubmit}
            >
              <FormControl
                type="search"
                placeholder="Search"
                className="me-2"
                aria-label="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button
                className={`d-inline-flex align-items-center ${styles.searchButton}`}
                variant="outline-success"
                type="submit"
              >
                <IoSearch size={22} />
              </Button>
            </Form>
          )}
          {/* Theme toggle for large screens */}
          <div
            className={`d-none d-lg-flex ${styles.themeToggle}`}
            onClick={toggleTheme}
          >
            <div
              className={`${styles.toggleTrack} ${
                theme === "dark" ? styles.dark : styles.light
              }`}
            >
              <div className={styles.toggleThumb} />
              <span className={styles.iconLeft}>
                <FaSun />
              </span>
              <span className={styles.iconRight}>
                <FaMoon />
              </span>
            </div>
          </div>
        </Navbar.Collapse>

        <Nav
          className={`${styles.login}`}
          style={{ marginRight: showSidebar ? "1rem" : "2rem" }}
        >
          {user ? (
            <>
              <Nav.Link as={Link} to={`/profile/${user.username}`}>
                <IoPersonCircleSharp size={35} />
                Hello, {user.username}
              </Nav.Link>
              <Nav.Link className={`d-none d-lg-block ${styles.logout}`}>
                <button onClick={handleLogoutAndRedirect}>Logout</button>
              </Nav.Link>
            </>
          ) : (
            <>
              <Nav.Link as={Link} to="/login">
                Login
                <IoPersonCircleSharp
                  size={35}
                  style={{ marginLeft: "0.25rem" }}
                />
              </Nav.Link>
            </>
          )}
        </Nav>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
