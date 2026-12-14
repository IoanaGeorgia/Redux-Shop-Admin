import { useState, useEffect } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CustomSelect from "./CustomSelect";
import Loading from "./Loading";

export default function ReusableForm({
  title,
  fields,
  initialData,
  onSubmit,
  onCancel,
  isLoading,
  errorMessage,
}) {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setFormData(initialData || {});
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modalFormWrapper">
      <p
        className="subtitle"
        style={{ marginBottom: "20px", fontSize: "1.2rem", fontWeight: "bold" }}
      >
        {title}
      </p>

      {errorMessage && (
        <p className="form-error" style={{ color: "red", marginBottom: "10px" }}>
          {errorMessage}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="container container-clear"
        style={{ display: "flex", flexDirection: "column", gap: "15px" }}
      >
        {fields.map((field) => (
          <div className="input-group" key={field.name}>
            <p>{field.label}:</p>

            {field.type === "select" ? (
              <CustomSelect
                name={field.name}
                value={formData[field.name] ?? ""}
                options={field.options}
                placeholder={field.placeholder}
                onChange={handleChange}
              />
            ) : field.type === "password" ? (
              <div
                className="input-span"
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  name={field.name}
                  value={formData[field.name] || ""}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  style={{ flex: 1 }}
                />
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowPassword((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setShowPassword((prev) => !prev);
                    }
                  }}
                  aria-label={showPassword ? "Ascunde parola" : "Arată parola"}
                  aria-pressed={showPassword}
                  style={{
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </span>
              </div>
            ) : (
              <input
                type={field.type}
                name={field.name}
                value={formData[field.name] || ""}
                onChange={handleChange}
                placeholder={field.placeholder}
              />
            )}
          </div>
        ))}

        {isLoading && <Loading size="sm" />}

        <div className="modal-btn-group">
          <button
            type="submit"
            disabled={isLoading}
            className="modal-btn modal-btn-primary"
          >
            {title.includes("Edit") ? "Save Changes" : "Submit"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="modal-btn modal-btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}