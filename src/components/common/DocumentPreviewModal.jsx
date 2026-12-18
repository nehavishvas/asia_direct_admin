import React, { useEffect, useState } from "react";
import axios from "axios";
import { Box, Modal } from "@mui/material";

export const buildDocUrl = (docPath) => {
  const raw = String(docPath || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  const base = String(process.env.REACT_APP_BASE_URLdocument || "")
    .replace(/['"]/g, "")
    .trim()
    .replace(/\/+$/, "");
  const cleanPath = raw.replace(/^\/+/, "");
  return base ? `${base}/${cleanPath}` : raw;
};

export default function DocumentPreviewModal({ open, title = "Document", docPath = "", onClose }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const fullUrl = buildDocUrl(docPath);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    if (!open || !fullUrl) {
      setPreviewUrl("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setPreviewUrl("");
    axios
      .get(fullUrl, { responseType: "blob" })
      .then((resp) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(resp.data);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!active) return;
        setPreviewUrl(fullUrl);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [open, fullUrl]);

  const isImage = /\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$)/i.test(fullUrl);

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "80%",
          height: "80vh",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 2,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h5 className="mb-0">{title}</h5>
          <div className="d-flex align-items-center gap-2">
            {fullUrl && (
              <a
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                Open in New Tab
              </a>
            )}
            <button onClick={onClose} className="btn btn-danger btn-sm">
              Close
            </button>
          </div>
        </div>
        {loading ? (
          <div className="d-flex justify-content-center align-items-center flex-grow-1">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : isImage ? (
          <div className="d-flex justify-content-center align-items-center flex-grow-1 overflow-auto">
            <img
              src={previewUrl || fullUrl}
              alt={title}
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
          </div>
        ) : (
          <iframe
            src={previewUrl || fullUrl}
            width="100%"
            height="100%"
            title={title}
            style={{ border: "none", flexGrow: 1 }}
          />
        )}
      </Box>
    </Modal>
  );
}
