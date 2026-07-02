import "./profile.css";
export default function Profile({ onClose, Params }) {
    if (!Params) return null;
    const actualData = Params.data || Params;
    const userId= actualData.userId?? actualData.UserId;
    const username= actualData.username?? actualData.Username;
    const fullName= actualData.fullName?? actualData.FullName;
    const email= actualData.email?? actualData.Email;
    const phoneNumber= actualData.phoneNumber?? actualData.PhoneNumber;
    const accountCreationDate= actualData.accountCreationDate?? actualData.AccountCreationDate;
    const roles= actualData.roles?? actualData.Roles?? [];
    const addresses= actualData.addresses?? actualData.Addresses?? [];
    return (
        <div className="profile-modal-backdrop" onClick={onClose}>
            <div className="map-modal" onClick={e => e.stopPropagation()}>
                <h2 style={{ marginTop: 0, marginBottom: "20px", color: "#1e293b" }}>User Profile</h2>
                <table>
                <tbody>
                    <tr>
                        <th>User ID</th>
                        <td>{userId}</td>
                    </tr>
                    <tr>
                        <th>Username</th>
                        <td>{username}</td>
                    </tr>
                    <tr>
                        <th>Full Name</th>
                        <td>{fullName}</td>
                    </tr>
                    <tr>
                        <th>Email</th>
                        <td>{email}</td>
                    </tr>
                    <tr>
                        <th>Phone Number</th>
                        <td>{phoneNumber}</td>
                    </tr>
                    <tr>
                        <th>Account Creation Date</th>
                        <td>
                            {accountCreationDate
                            ? new Date(accountCreationDate).toLocaleDateString()
                            : "—"}
                        </td>
                    </tr>
                    <tr>
                        <th>Roles</th>
                        <td>{roles.length ? roles.join(", ") : "—"}</td>
                    </tr>
                    <tr>
                        <th>Addresses</th>
                        <td>
                            {addresses.length
                            ? addresses.map((addr, i) => {
                                const addrStr = typeof addr === 'object' ? (addr.fullAddress || addr.FullAddress || JSON.stringify(addr)) : addr;
                                return <div key={i}>{addrStr}</div>;
                            })
                            : "—"}
                        </td>
                    </tr>
                </tbody>
            </table>
            <div className="map-actions">
                <button className="categories-btn" style={{ background: "#64748b", padding: "10px 20px" }} onClick={onClose}>Close</button>
            </div>
        </div>
        </div>
    );
}