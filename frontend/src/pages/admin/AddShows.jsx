import React, { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import Title from "../../components/admin/Title";
import BlurCircle from "../../components/BlurCircle";
import {
  CheckIcon,
  StarIcon,
  Trash2Icon,
  CalendarPlusIcon,
  ClockIcon,
  TicketIcon,
  FilmIcon,
  PlusIcon,
} from "lucide-react";
import { kConverter } from "../../lib/kConverter";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const AddShows = () => {
  const { axios, token, user, image_base_url, fetchShows } = useAppContext();
  const currency = import.meta.env.VITE_CURRENCY;

  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [dateTimeSelection, setDateTimeSelection] = useState({});
  const [dateTimeInput, setDateTimeInput] = useState("");
  const [showPrice, setShowPrice] = useState("");
  const [addingShow, setAddingShow] = useState(false);

  const fetchNowPlayingMovies = async () => {
    try {
      const { data } = await axios.get("/api/show/now-playing", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) setNowPlayingMovies(data.movies);
    } catch (error) {
      console.error("Error fetching movies ", error);
    }
  };

  const handleDateTimeAdd = () => {
    if (!dateTimeInput) return;
    const [date, time] = dateTimeInput.split("T");
    if (!date || !time) return;
    setDateTimeSelection((prev) => {
      const times = prev[date] || [];
      if (!times.includes(time)) return { ...prev, [date]: [...times, time] };
      return prev;
    });
  };

  const handleRemoveTime = (date, time) => {
    setDateTimeSelection((prev) => {
      const filteredTimes = prev[date].filter((t) => t !== time);
      if (filteredTimes.length === 0) {
        const { [date]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [date]: filteredTimes };
    });
  };

  const handleSubmit = async () => {
    try {
      setAddingShow(true);
      if (!selectedMovie || Object.keys(dateTimeSelection).length === 0 || !showPrice) {
        return toast("Missing required fields..");
      }
      const showInput = Object.entries(dateTimeSelection).map(([date, time]) => ({ date, time }));
      const payload = { movieId: selectedMovie, showInput, showPrice: Number(showPrice) };
      const { data } = await axios.post("/api/show/add", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        toast.success(data.message);
        setSelectedMovie(null);
        setDateTimeSelection({});
        setShowPrice("");
        await fetchShows();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Submission Error ", error);
      toast.error("An error occurred. Please try again..");
    }
    setAddingShow(false);
  };

  useEffect(() => {
    if (user) fetchNowPlayingMovies();
  }, [user]);

  const selectedMovieData = nowPlayingMovies.find((m) => m.id === selectedMovie);
  const totalSlots = Object.values(dateTimeSelection).reduce((acc, times) => acc + times.length, 0);

  if (nowPlayingMovies.length === 0) return <Loading />;

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <FilmIcon className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-white/30">Admin</span>
        </div>
        <Title text1="Add" text2="Shows" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">

        {/* LEFT — Movie selection */}
        <div className="xl:col-span-2 relative">
          <BlurCircle top="-60px" left="-40px" />

          <div className="flex items-center gap-3 mb-4">
            <div className="w-1 h-5 bg-primary rounded-full" />
            <h2 className="text-sm font-semibold tracking-widest uppercase text-white/70">
              Now Playing
            </h2>
            <span className="text-xs text-white/30 bg-white/5 border border-white/8 px-2 py-0.5 rounded-full">
              {nowPlayingMovies.length}
            </span>
          </div>

          {/* Movie grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-4 gap-2.5 sm:gap-3">
            {nowPlayingMovies.map((movie) => (
              <div
                key={movie.id}
                onClick={() => setSelectedMovie(movie.id)}
                className={`relative cursor-pointer rounded-xl overflow-hidden transition-all duration-300
                  ${selectedMovie === movie.id
                    ? "ring-2 ring-primary shadow-[0_0_20px_rgba(229,9,20,0.35)] scale-[1.02]"
                    : "ring-1 ring-white/8 hover:ring-white/20 hover:-translate-y-0.5"
                  }
                  ${selectedMovie && selectedMovie !== movie.id ? "opacity-45" : "opacity-100"}
                `}
              >
                {/* Poster */}
                <div className="relative aspect-2/3">
                  <img
                    src={image_base_url + movie.poster_path}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />

                  {/* Rating */}
                  <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-1.5 py-0.5">
                    <StarIcon className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                    <span className="text-[10px] font-semibold text-white">{movie.vote_average.toFixed(1)}</span>
                  </div>

                  {/* Selected checkmark */}
                  {selectedMovie === movie.id && (
                    <div className="absolute top-1.5 right-1.5 w-6 h-6 bg-primary rounded-md flex items-center justify-center shadow-lg">
                      <CheckIcon className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    </div>
                  )}
                </div>

                {/* Title */}
                <div className="p-1.5 bg-[#0d0d14]">
                  <p className="text-[10px] sm:text-xs font-medium text-white/80 truncate">{movie.title}</p>
                  <p className="text-[9px] sm:text-[10px] text-white/30 mt-0.5">{movie.release_date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Configuration panel */}
        <div className="xl:col-span-1 flex flex-col gap-5">

          {/* Selected movie summary */}
          {selectedMovieData && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/25 animate-fade-in">
              <img
                src={image_base_url + selectedMovieData.poster_path}
                alt={selectedMovieData.title}
                className="w-10 h-14 object-cover rounded-lg shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] text-primary font-semibold tracking-widest uppercase mb-0.5">Selected</p>
                <p className="text-sm font-semibold text-white truncate">{selectedMovieData.title}</p>
                <p className="text-xs text-white/40 mt-0.5">{selectedMovieData.release_date}</p>
              </div>
            </div>
          )}

          {/* Price */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/3 border border-white/8">
            <div className="flex items-center gap-2 mb-3">
              <TicketIcon className="w-4 h-4 text-amber-400" />
              <label className="text-xs font-semibold tracking-widest uppercase text-white/60">
                Show Price
              </label>
            </div>
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 focus-within:border-primary/50 rounded-xl px-3 py-2.5 transition-colors duration-200">
              <span className="text-sm font-bold text-white/40">{currency}</span>
              <input
                min={0}
                type="number"
                value={showPrice}
                onChange={(e) => setShowPrice(e.target.value)}
                placeholder="0.00"
                className="flex-1 bg-transparent outline-none text-white placeholder-white/20 text-sm font-medium"
              />
            </div>
          </div>

          {/* Date & Time picker */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/3 border border-white/8">
            <div className="flex items-center gap-2 mb-3">
              <CalendarPlusIcon className="w-4 h-4 text-sky-400" />
              <label className="text-xs font-semibold tracking-widest uppercase text-white/60">
                Date & Time
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={dateTimeInput}
                onChange={(e) => setDateTimeInput(e.target.value)}
                className="flex-1 min-w-0 bg-black/30 border border-white/10 focus:border-primary/50 rounded-xl px-3 py-2.5 text-white text-xs outline-none transition-colors duration-200 
                  scheme-dark"
              />
              <button
                onClick={handleDateTimeAdd}
                className="shrink-0 w-10 h-10 flex items-center justify-center bg-primary hover:bg-primary/80 rounded-xl transition-colors duration-200 cursor-pointer shadow-[0_0_16px_rgba(229,9,20,0.3)]"
              >
                <PlusIcon className="w-4 h-4 text-white" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Selected date-time slots */}
          {Object.keys(dateTimeSelection).length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white/3 border border-white/8 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ClockIcon className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-semibold tracking-widest uppercase text-white/60">
                    Scheduled Slots
                  </h3>
                </div>
                <span className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full font-medium">
                  {totalSlots} slot{totalSlots !== 1 ? "s" : ""}
                </span>
              </div>

              <ul className="space-y-3">
                {Object.entries(dateTimeSelection).map(([date, times]) => (
                  <li key={date}>
                    <p className="text-[11px] font-semibold text-white/40 tracking-widest uppercase mb-1.5">{date}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {times.map((time) => (
                        <div
                          key={time}
                          className="flex items-center gap-1.5 bg-primary/10 border border-primary/25 text-white/80 text-xs font-medium px-2.5 py-1.5 rounded-lg"
                        >
                          <span>{time}</span>
                          <button
                            onClick={() => handleRemoveTime(date, time)}
                            className="text-red-500/60 hover:text-red-400 transition-colors duration-150 cursor-pointer"
                          >
                            <Trash2Icon className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={addingShow}
            className={`w-full py-3 rounded-xl text-sm font-bold tracking-widest uppercase text-white transition-all duration-200 cursor-pointer
              ${addingShow
                ? "bg-primary/40 cursor-not-allowed"
                : "bg-primary hover:bg-primary/85 shadow-[0_0_24px_rgba(229,9,20,0.35)] hover:shadow-[0_0_32px_rgba(229,9,20,0.5)]"
              }`}
          >
            {addingShow ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Adding Show…
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <PlusIcon className="w-4 h-4" strokeWidth={2.5} />
                Add Show
              </span>
            )}
          </button>

        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease both; }
      `}</style>
    </div>
  );
};

export default AddShows;