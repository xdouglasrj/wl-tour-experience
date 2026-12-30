import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { formatPostDate } from "./Blog";
import { bookingMessage, bookingTexts } from "./bookingMessage";

const timeOptions = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
];

function todayInSaoPaulo() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;
  return `${year}-${month}-${day}`;
}

function BookingForm({ language, action, onSend }) {
  const text = bookingTexts[language];
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [people, setPeople] = useState("2");
  const [spoken, setSpoken] = useState(text.spokenOptions[text.spokenDefault]);
  const [format, setFormat] = useState(text.formatOptions[0]);
  const [drone, setDrone] = useState(text.droneOptions[0]);
  const [minDate, setMinDate] = useState(undefined);

  useEffect(() => {
    setMinDate(todayInSaoPaulo());
  }, []);

  const formattedDate = date ? formatPostDate(date, language) : "";
  const message = bookingMessage(
    { date: formattedDate, time, people, spoken, format, drone },
    language,
  );

  return (
    <form
      className="booking-form"
      action={action}
      method="get"
      target="_blank"
      onSubmit={onSend}
      aria-label={text.label}
      data-testid="booking-form"
    >
      <input type="hidden" name="text" value={message} />
      <label>
        <span>{text.date}</span>
        <input
          type="date"
          required
          min={minDate}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          data-testid="booking-date"
        />
      </label>
      <label>
        <span>{text.time}</span>
        <select
          value={time}
          onChange={(event) => setTime(event.target.value)}
          data-testid="booking-time"
        >
          {timeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{text.people}</span>
        <input
          type="number"
          required
          min={1}
          max={30}
          step={1}
          inputMode="numeric"
          value={people}
          onChange={(event) => setPeople(event.target.value)}
          data-testid="booking-people"
        />
      </label>
      <label>
        <span>{text.spoken}</span>
        <select
          value={spoken}
          onChange={(event) => setSpoken(event.target.value)}
          data-testid="booking-spoken"
        >
          {text.spokenOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{text.format}</span>
        <select
          value={format}
          onChange={(event) => setFormat(event.target.value)}
          data-testid="booking-format"
        >
          {text.formatOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{text.drone}</span>
        <select
          value={drone}
          onChange={(event) => setDrone(event.target.value)}
          data-testid="booking-drone"
        >
          {text.droneOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="cta cta-primary"
        data-testid="booking-submit"
      >
        {text.submit}
        <ArrowUpRight size={17} strokeWidth={2.5} />
      </button>
      <ul className="booking-notes">
        {text.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </form>
  );
}

export default BookingForm;
