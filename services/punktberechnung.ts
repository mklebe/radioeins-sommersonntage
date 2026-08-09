import { PlaylistSong } from "../pages/updatePage";
import { Song, SonntagsTipp, TippStatus } from "../types";
import Fuse from 'fuse.js';

export interface SonntagsTippResult {
  punktzahl: number;
  hits: Array<TippStatus>;
}

export const calculatePointsForTipps = (tippField: SonntagsTipp, rankedSonntagsListe: Array<PlaylistSong>): SonntagsTippResult => {
  const hits = retrieveHitsForBingofeld(tippField.bingofeld, rankedSonntagsListe);
  if(typeof tippField.joker === "number") {
    hits[tippField.joker] = TippStatus.JOKER;
  }
  let punktzahl = calculatePositionPointsForTipps(hits);
  punktzahl += calculateBingoPoints(hits);
  punktzahl += calculatePointsForCorrectWinner(hits);

  return {punktzahl, hits};
}

const spaltenHit = (spaltenNummer: number, position: number) => {
  if(spaltenNummer === 0) {
    return position > 80 && position <= 100;
  }
  else if (spaltenNummer === 1) {
    return position > 60 && position <= 80;
  }
  else if (spaltenNummer === 2) {
    return position > 40 && position <= 60;
  }
  else if (spaltenNummer === 3) {
    return position > 20 && position <= 40;
  }
  else if (spaltenNummer === 4) {
    return position > 0 && position <= 20;
  }

  return false;
}

const setUpSearchIndicies = (sonntagsPlaylist : Array<PlaylistSong>) => {
  const fuseConfig = {shouldSort: true,
    threshold: 0.25,
    includeScore: true,
  };
  const artistIndex = new Fuse(sonntagsPlaylist, {
    ...fuseConfig,
    keys: ["artist"]
  });
  const titleIndex = new Fuse(sonntagsPlaylist, {
    ...fuseConfig,
    keys: ["title"]
  });
  return {artistIndex, titleIndex};
}

const retrieveHitsForBingofeld = (bingofeld: Array<Song>, sonntagsPlaylist: Array<PlaylistSong>) => {
  const hitsForField: Array<TippStatus> = [];
  const {artistIndex, titleIndex} = setUpSearchIndicies(sonntagsPlaylist)
  bingofeld.forEach((song, index) => {
    if(!song.artist || !song.title) {
      hitsForField[index] = TippStatus.NOT_HIT;
      return;
    }
    const artistHits = artistIndex.search(song.artist).map(item => item.item);
    if (!artistHits) {
      hitsForField[index] = TippStatus.NOT_HIT;
      return;
    }
    const titleHits = titleIndex.search(song.title).map(item => item.item);
    if(!titleHits) {
      hitsForField[index] = TippStatus.NOT_HIT;
      return;
    }
    const hit = artistHits.filter((value) => titleHits.includes(value))[0]
    if(!hit) {
      hitsForField[index] = TippStatus.NOT_HIT;
      return;
    }

    if (index === 4 && hit.position === 1) {
      hitsForField[index] = TippStatus.CORRECT_WINNER;
      return;
    }

    if(spaltenHit(index % 5, hit.position)) {
      hitsForField[index] = TippStatus.CORRECT_COLUMN;
      return;
    }

    hitsForField[index] = TippStatus.IN_LIST;
  });

  return hitsForField;
}; 

const pointsPerHit = new Map<TippStatus, number>();
pointsPerHit.set(TippStatus.NOT_HIT, 0);
pointsPerHit.set(TippStatus.IN_LIST, 1);
pointsPerHit.set(TippStatus.CORRECT_COLUMN, 3);
pointsPerHit.set(TippStatus.CORRECT_WINNER, 3);
pointsPerHit.set(TippStatus.JOKER, 0)

const calculatePositionPointsForTipps = (tipps: Array<TippStatus>): number => {
  return tipps.reduce((acc, current) => acc + pointsPerHit.get(current)!, 0);
}

const calculateBingoPoints = (tipps: Array<TippStatus>): number => {
  let result = 0;
  const fieldOfHits = tipps.map((s) => s === TippStatus.NOT_HIT ? 0 : 1 )
  for(let i = 0; i < 5; i++) {
    const sumOfCulumn = fieldOfHits[i] + fieldOfHits[i+5] + fieldOfHits[i+10] + fieldOfHits[i+15] + fieldOfHits[i+20];
    if (sumOfCulumn === 5) {
      result += 10;
    }
    const sumOfRow = fieldOfHits[i*5] + fieldOfHits[i*5+1] + fieldOfHits[i*5+2] + fieldOfHits[i*5+3] + fieldOfHits[i*5+4];
    if(sumOfRow === 5) {
      result += 10;
    }
  }
  const sumOfFirstDiagonal = fieldOfHits[0] + fieldOfHits[6] + fieldOfHits[12] + fieldOfHits[18] + fieldOfHits[24];
  if(sumOfFirstDiagonal === 5) {
    result += 10;
  }
  const sumOfAntoginstDiagonals = fieldOfHits[4] + fieldOfHits[8] + fieldOfHits[12] + fieldOfHits[16] + fieldOfHits[20];
  if(sumOfAntoginstDiagonals === 5) {
    result += 10;
  }
  return result;
}

const calculatePointsForCorrectWinner = (tipps: Array<TippStatus>):number => {
  if (tipps.includes(TippStatus.CORRECT_WINNER)) {
    return 10;
  }
  return 0;
}
