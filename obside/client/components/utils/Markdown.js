import { useState, useEffect } from "react";

const Markdown = ({ text }) => {
  const [formattedText, setFormattedText] = useState(text);

  useEffect(() => {
    const formattedWords = [];
    const words = text.split(" ");
    const linkRegex =
      /[(http(s)?):\/\/(www\.)?a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/gi;
    for (let word of words) {
      if (word.match(linkRegex)) {
        let redirect = word;
        if (!word.startsWith("https://") && !word.startsWith("http://")) {
          redirect = `//${word}`;
        }
        word = (
          <>
            <a
              className="text-sky-500"
              href={redirect}
              target="_blank"
              rel="noopener noreferrer"
            >
              {word}
            </a>{" "}
          </>
        );
        formattedWords.push(word);
      } else {
        formattedWords.push(`${word} `);
      }
    }
    setFormattedText(<>{formattedWords}</>);
  }, []);

  return formattedText;
};

export default Markdown;
