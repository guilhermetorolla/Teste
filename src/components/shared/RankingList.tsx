import { RankingEntry } from "@/data/types";
import { Coins, Trophy } from "lucide-react";

interface RankingListProps {
  entries: RankingEntry[];
  showMedals?: boolean;
}

const medalColors = ["text-accent", "text-muted-foreground", "text-orange-600"];

export function RankingList({ entries, showMedals = true }: RankingListProps) {
  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <div
          key={entry.employeeId}
          className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
            entry.rank <= 3 && showMedals
              ? "bg-card border border-border shadow-sm"
              : "hover:bg-muted/50"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
            entry.rank === 1
              ? "bg-gradient-gold text-gold-foreground"
              : entry.rank === 2
              ? "bg-muted text-muted-foreground"
              : entry.rank === 3
              ? "bg-orange-100 text-orange-700"
              : "text-muted-foreground"
          }`}>
            {entry.rank <= 3 && showMedals ? (
              <Trophy className={`w-4 h-4 ${medalColors[entry.rank - 1]}`} />
            ) : (
              entry.rank
            )}
          </div>
          <img src={entry.avatar} alt={entry.name} className="w-9 h-9 rounded-full bg-muted" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{entry.name}</p>
            <p className="text-xs text-muted-foreground">{entry.department}</p>
          </div>
          <div className="flex items-center gap-1">
            <Coins className="w-4 h-4 text-accent" />
            <span className="font-bold text-sm text-foreground">{entry.points.toLocaleString("pt-BR")}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
