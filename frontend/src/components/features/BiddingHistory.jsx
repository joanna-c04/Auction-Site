import React from 'react';
import { Table } from 'react-bootstrap';
import styles from './BiddingHistory.module.css';

const BiddingHistory = ({ startingPrice, bids = [] }) => {
    return (
        <div className={styles.tableContainer}>
            <Table striped bordered hover className={styles.table}>
                <thead>
                    <tr>
                        <th>Bidder</th>
                        <th>Bid Amount</th>
                        <th>Bid Time</th>
                    </tr>
                </thead>
                <tbody>
                    {bids.length > 0 ? (
                        bids.map((bid, index) => (
                            <tr key={index}>
                                <td>{bid.username}</td>
                                <td>£{bid.amount}</td>
                                <td>{new Date(bid.created_at).toLocaleString()}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="3">No bids submitted.</td>
                        </tr>
                    )}
                </tbody>
            </Table>
        </div>
    );
};

export default BiddingHistory;