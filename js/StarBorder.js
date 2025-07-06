import "./StarBorder.css";

const StarBorder = ({
  as: Component = "button",
  className = "",
  color = "cyan",
  speed = "6s",
  children,
  ...rest
}) => {
  return (
    Component === "a" 
      ? (
        <a 
          className={`star-border-container ${className}`} 
          {...rest}
        >
          <div className="border-gradient-bottom"></div>
          <div className="border-gradient-top"></div>
          <div className="inner-content">{children}</div>
        </a>
      )
      : (
        <button 
          className={`star-border-container ${className}`} 
          {...rest}
        >
          <div className="border-gradient-bottom"></div>
          <div className="border-gradient-top"></div>
          <div className="inner-content">{children}</div>
        </button>
      )
  );
};

export default StarBorder; 