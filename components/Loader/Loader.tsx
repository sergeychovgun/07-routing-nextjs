import css from "./Loader.module.css";

const Loader = () => {
  return (
    <div className={css.wrapper}>
      <p className={css.text}>Loading, please wait...</p>
    </div>
  );
};

export default Loader;
