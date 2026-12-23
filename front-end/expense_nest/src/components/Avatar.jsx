// src/components/Avatar.jsx


import React from "react";
import { getInitials } from "../utils/finance";

export default function Avatar({ customer, className = "avatar-circle" }) {
    if (customer?.profilePhoto) {
        return <img src={customer.profilePhoto} alt="Profile" className={`${className} avatar-img`} />;
    }
    return <div className={className}>{getInitials(customer?.firstName, customer?.lastName)}</div>;
}