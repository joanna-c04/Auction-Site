const PendingRequestList = ({title, list, ButtonFragment}) => {
    return (
        <>
            {title}
            {list?.length == 0 ?
                <div>
                    No items
                </div> :
                <>
                    {list.map(request => (
                        <li key={request.id}>
                            <p>Auction ID: {request.auction_id}</p>
                            <p>Status: {request.status}</p>
                            <p>Created At: {request.created_at}</p>
                            <ButtonFragment/>
                        </li>
                    ))}
                </>
            }
        </>
    );
}