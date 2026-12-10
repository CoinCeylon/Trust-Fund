//Connecting the pages

import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Campaigns from "./pages/Campaigns";
import CampaignDetails from "./pages/CampaignDetails";
import VerifyDonations from "./pages/VerifyDonations";
import DonationForm from "./pages/DonationForm";
import DonationConfirmation from "./pages/DonationConfirmation";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import StartFundraiser from "./pages/StartFundraiser";
import IndividualApplication from "./pages/IndividualApplication";
import AdminApplications from "./pages/AdminApplications";
import FamilyCommunityApplication from "./pages/FamilyCommunityApplication";
import OrganizationApplication from "./pages/OrganizationApplication";
import Login from "./pages/Login";

function App() {
  return (
    <>
      <Navbar />

      <Routes>

        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Campaign listing */}
        <Route path="/campaigns" element={<Campaigns />} /> 

        {/* Individual campaign details */}
        <Route path="/campaigns/:id" element={<CampaignDetails />} />

        {/* Donation form */}
        <Route path="/donate/:id" element={<DonationForm />}/>

        {/*Donation Confirmation form */}
        <Route path="/donation-confirmation" element={<DonationConfirmation />}/>

        {/* Blockchain verification */}
        <Route path="/verify" element={<VerifyDonations/>} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/about" element={<About />} />

        <Route path="/start-fundraiser" element={<StartFundraiser />} />

        <Route path="/apply/individual" element={<IndividualApplication />} />

        {/* Administrator application management */}
        <Route path="/admin/applications" element={<AdminApplications />} />

        <Route path="/apply/family-community" element={<FamilyCommunityApplication />} />

        <Route path="/apply/organization" element={<OrganizationApplication />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        
      </Routes>
    </>
  );
}
//        <Route path="/campaigns" element={<Campaigns />} /> This tells when someone visits "/campaigns",display the Campaigns components

export default App;
