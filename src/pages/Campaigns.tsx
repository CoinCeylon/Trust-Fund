import { useState } from "react";
import { Search, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { campaigns } from "../data/campaigns";

//Old campaign array
/*
const campaigns = [
  {
    id: 1,
    title: "Education for Children",
    description:
      "Help children access quality education, books and learning materials.",
    category: "Education",
    raised: 75000,
    target: 100000,
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=700",
  },
  {
    id: 2,
    title: "Clean Water Project",
    description:
      "Help rural communities gain access to safe and clean drinking water.",
    category: "Environment",
    raised: 40000,
    target: 100000,
    image:
      "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=700",
  },
  {
    id: 3,
    title: "Support Local Families",
    description:
      "Provide essential supplies and financial support to families in need.",
    category: "Community",
    raised: 60000,
    target: 80000,
    image:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=700",
  },
  {
    id: 4,
    title: "Healthcare for Everyone",
    description:
      "Help provide medical supplies and healthcare assistance to communities.",
    category: "Healthcare",
    raised: 30000,
    target: 75000,
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=700",
  },
  {
    id: 5,
    title: "School Library Project",
    description:
      "Build better learning opportunities by providing books and library facilities.",
    category: "Education",
    raised: 50000,
    target: 90000,
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700",
  },
  {
    id: 6,
    title: "Community Food Support",
    description:
      "Support food distribution programs for vulnerable communities.",
    category: "Community",
    raised: 25000,
    target: 60000,
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=700",
  },
];
*/
const categories = [
  "All",
  "Education",
  "Healthcare",
  "Environment",
  "Community",
];

function Campaigns() {
//const [search, setSearch] = useState("");
//This will create a state variable called "search"
//When someone types somthing into the search bar, React update this variable
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
//campaigns.filter()
//This displays all matching campaings automatically
  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch =
      campaign.title.toLowerCase().includes(search.toLowerCase()) ||
      campaign.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      campaign.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="campaigns-page">
      <section className="campaigns-header">
        <span className="tag">MAKE A DIFFERENCE</span>

        <h1>Explore Campaigns</h1>

        <p>
          Discover meaningful causes and help create a positive
          impact through transparent donations.
        </p>

        <div className="search-box">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search for campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)} //This detects what the user types "Education",the search variable becomes "Education"
          />
        </div>
      </section>

      <section className="all-campaigns">
        <div className="filter-section">
          <h2>Available Campaigns</h2>

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "filter-button active"
                    : "filter-button"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <p className="campaign-count">
          Showing {filteredCampaigns.length} campaigns
        </p>

        <div className="campaign-grid">
            {filteredCampaigns.map((campaign) => {
            const percentage = Math.min(
              Math.round((campaign.raised / campaign.target) * 100),
              100
            );
//pg 151 | filteredCampaigns.map((campaign) 
// This displays all matching campaigns 
            return (
              <article className="campaign-card" key={campaign.id}>
                <img
                  src={campaign.image}
                  alt={campaign.title}
                />

                <div className="campaign-info">
                  <span className="category">
                    {campaign.category}
                  </span>

                  <h3>{campaign.title}</h3>

                  <p>{campaign.description}</p>

                  <div className="progress-info">
                    <strong>
                      Rs. {campaign.raised.toLocaleString()}
                    </strong>

                    <span>{percentage}%</span>
                  </div>

                  <div className="progress-bar">
                    <div
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p className="target">
                    Goal: Rs. {campaign.target.toLocaleString()}
                  </p>

                  <Link
                    to={`/campaigns/${campaign.id}`}
                    className="donate-link"
                  >
                    View campaign <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>


        {filteredCampaigns.length === 0 && ( // This displays a message when there are no matching results.
          <div className="no-results">
            <h3>No campaigns found</h3>
            <p>Try another search term or category.</p>

            <button
              className="filter-button active"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Campaigns;