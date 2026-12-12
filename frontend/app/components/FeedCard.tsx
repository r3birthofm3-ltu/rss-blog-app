type FeedCardProps = {
  title: string;
  preview: string;
  source: string;
  shortcut?: string;
  imageUrl?: string;
};

export default function FeedCard({
  title,
  preview,
  source,
  shortcut,
  imageUrl,
}: FeedCardProps) {
  return (
    <div className="feed-card mb-3 border rounded p-3 bg-body shadow-sm">
      {imageUrl && (
        <img
          src={imageUrl}
          className="card-img-top mb-2"
          alt={title}
          style={{ height: "200px", objectFit: "cover" }}
        />
      )}

      <div className="feed-card-body">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="feed-card-title mb-0 grow">{title}</h5>
          {shortcut && (
            <span className="badge bg-secondary ms-2 shrink-0">{shortcut}</span>
          )}
        </div>

        <p className="feed-card-preview mt-2 mb-2">
          {preview.length > 100 ? `${preview.substring(0, 100)}...` : preview}
        </p>

        <small className="feed-card-source text-muted">Source: {source}</small>
      </div>
    </div>
  );
}
