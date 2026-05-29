import React, { useState } from "react";
import { Search, Lock, ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    question: "What is the living room theme?",
    answer: "Warm Mediterranean Contemporary with terracotta accents and cream walls",
  },
  {
    question: "What paint is used in the hall?",
    answer: 'Asian Paints "Antique Ivory" shade #F5E6C8',
  },
  {
    question: "What flooring is used throughout?",
    answer: "Italian marble on ground floor, warm teak on first floor",
  },
  {
    question: "Who designed the interiors?",
    answer: "Casa Interiors, Bangalore (Premium access required for details)",
    restricted: true,
  },
  {
    question: "What is the false ceiling material?",
    answer: "Gypsum with recessed warm-white LED coves",
  },
  {
    question: "How many rooms does the villa have?",
    answer: "4 bedrooms, living, dining, kitchen, study, 2 balconies",
  },
  {
    question: "Is there a garden?",
    answer: "Yes, a 1200 sq ft landscaped garden by GreenThumb",
  },
  {
    question: "What smart home features are installed?",
    answer: "Voice-controlled lights, AC, and security (details need approval)",
    restricted: true,
  },
  {
    question: "What is the kitchen style?",
    answer: "Modular kitchen in warm walnut finish with quartz countertop",
  },
  {
    question: "What are the balcony dimensions?",
    answer: "Sensitive information, request access to view",
    restricted: true,
  },
  {
    question: "What is the furniture style?",
    answer: "Bespoke handcrafted teak with warm fabric upholstery",
  },
  {
    question: "Is there a home theater?",
    answer: "Yes, in the first-floor lounge",
  },
  {
    question: "What color is the master bedroom?",
    answer: "Confidential, family access only",
    restricted: true,
  },
  {
    question: "What lighting theme is used?",
    answer: "Warm 3000K LEDs throughout, layered with accent lighting",
  },
  {
    question: "What is the plot size?",
    answer: "8000 sq ft (ground footprint: 3200 sq ft)",
  },
];

function FAQ() {
  const [search, setSearch] = useState("");
  const [openItems, setOpenItems] = useState({});
  const userId = localStorage.getItem("userId");
  const isLoggedIn = !!userId;

  const toggleItem = (index) => {
    setOpenItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const filteredFAQs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="content-wrapper" style={{ maxWidth: "800px" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 className="font-serif" style={{ fontSize: "2.5rem", marginBottom: "12px" }}>Interior FAQ</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", marginBottom: "24px" }}>
            Answers to common questions about the design, materials, and concepts used in Serene Palms.
          </p>

          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              type="search"
              placeholder="Search questions..."
              className="form-control search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="card" style={{ padding: "20px 32px" }}>
          {filteredFAQs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-secondary)" }}>
              No questions found matching your search.
            </div>
          ) : (
            <div className="accordion">
              {filteredFAQs.map((faq, index) => {
                const isLocked = faq.restricted && !isLoggedIn;
                const isOpen = !!openItems[index];

                return (
                  <div key={index} className="accordion-item">
                    <button
                      className="accordion-trigger"
                      onClick={() => toggleItem(index)}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {isLocked && <Lock size={16} style={{ color: "var(--text-secondary)" }} />}
                        <span style={{ color: isLocked ? "var(--text-secondary)" : "var(--text-color)" }}>
                          {faq.question}
                        </span>
                      </span>
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    
                    {isOpen && (
                      <div className="accordion-content" style={{ animation: "modalEnter 0.2s ease" }}>
                        {isLocked ? (
                          <span style={{ fontStyle: "italic" }}>
                            This information requires elevated access to view. Please register or sign in.
                          </span>
                        ) : (
                          faq.answer
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FAQ;
