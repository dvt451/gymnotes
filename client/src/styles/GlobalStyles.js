// styles/GlobalStyles.js
import { createGlobalStyle } from 'styled-components';
import { colors } from './commonStyle';
// CSS переменные для тем и шрифтов
const GlobalStyles = createGlobalStyle`
@import url("https://fonts.googleapis.com/css?family=Inter:100,200,300,regular,500,600,700,800,900,100italic,200italic,300italic,italic,500italic,600italic,700italic,800italic,900italic&display=swap");

  /* Сброс стилей */
  *,
  *::before,
  *::after {
    padding: 0;
    margin: 0;
    border: 0;
    box-sizing: border-box;
  }

  html,
  body {
    height: 100%;
  }

  body {
    color: ${colors.text};
    line-height: 1.5;
    font-family: "Inter", sans-serif;
    font-size: 1rem;
    font-weight: 400;
    background-color: ${colors.blueDark};
    /* Оптимизация рендеринга */
    text-rendering: optimizeLegibility;
    -ms-text-size-adjust: 100%;
    -moz-text-size-adjust: 100%;
    -webkit-text-size-adjust: 100%;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    
    min-width: 20rem;
  }

  /* Стилизация форм */
  input,
  button,
  textarea,
  select {
    font-family: "Inter", sans-serif;
    font-weight: inherit;
    font-size: inherit;
    line-height: inherit;
    color: inherit;
  }

  button {
    cursor: pointer;
    background-color: transparent;
    border: none;
    padding: 0;
    margin: 0;
    
    &:focus {
      outline: none;
    }
    
    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  }

  input,
  textarea {
    &::placeholder {
      color: var(--app-muted-text-color, rgba(0, 0, 0, 0.4));
    }
    
    &:focus {
      outline: none;
    }
  }

  /* Ссылки */
  a {
    color: inherit;
    text-decoration: none;
    cursor: pointer;
    
    &:hover {
      text-decoration: underline;
    }
    
    &:visited {
      color: inherit;
    }
  }

  /* Списки */
  ul,
  ol {
    list-style: none;
  }

  /* Изображения */
  img {
    max-width: 100%;
    height: auto;
    vertical-align: middle;
  }

  /* Типографика */
  h1, h2, h3, h4, h5, h6 {
    margin: 0;
    padding: 0;
    font-weight: 600;
    line-height: 1.2;
  }
`;

export default GlobalStyles;