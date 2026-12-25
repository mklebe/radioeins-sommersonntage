import { PlaylistSong } from "../pages/updatePage";
import { Song } from "../types";
const jsdom = require("jsdom");
const { JSDOM } = jsdom;

const sonntagStart = new Date();
sonntagStart.setHours(9);
sonntagStart.setMinutes(0);


interface TimedSong extends Song {
  time: Date;
}

const extractSongsFromHtml = (htmlString: string) => {
  const dom = new JSDOM(htmlString);

  const rawSongs: Array<TimedSong> = Array.from(
    dom.window.document.querySelectorAll(".playlist_tables .play_track")
  );
  console.log(rawSongs.length);
  const songsAfterNine = rawSongs.map((songContainer: any) => {
    const artist = songContainer.querySelector(".trackinterpret").textContent as string || "";
    const title = songContainer.querySelector(".tracktitle").textContent as string || "";

    return {
      artist,
      title,
    }
  });

  return songsAfterNine;
}

const extractSongsFromFinalPlaylist = (htmlString: string): Array<Song> => {
  const dom = new JSDOM(htmlString);

  const rawSongs: Array<TimedSong> = Array.from(
    dom.window.document.querySelectorAll(".table tr")
  );

  const songsAfterNine = rawSongs.map((songContainer: any) => {
    const artist = songContainer.querySelector("td:nth-child(2)").textContent as string || "";
    const title = songContainer.querySelector("td:nth-child(3)").textContent as string || "";

    return {
      artist,
      title,
    }
  });

  return songsAfterNine;
}

enum Categories {
  NUR_EIN_WORT = "Top100NurEinWort",
  ONE_LOVE = "Top100OneLove",
  DARKNESS = "Top100Darkness",
  FRIEND = "Top100Friend",
  FIFTIES = "Top100Fifties",
  NIGHT = "Top100Night",
  DISKO = "Top100Disko",
  // 2026
  HIP_HOP = "Top100HipHop",
  TIME = "Top100Zeit",
  HITS = "Top100Schlager",
  MELANCHOLIE = "Top100Melancholie",
  SCHAUSPIELERINNEN = "Top100Schauspielerinnen",
  GLAMROCK = "Top100Glamrock",
  BESTER_SONG = "Top100BesterSong",
  WEIHNACHT = "Top100Weihnachten",
}

const getUrlsForCategory = (day: string, month: string, year: string): Array<string> => {
  const baseUrl = `https://www.radioeins.de/programm/sendungen/sondersendung/playlisten/${year}/${month}/`;
  
  return [
    `${baseUrl}${year}${month}${day}_0900.html`,
    `${baseUrl}${year}${month}${day}_1200.html`,
    `${baseUrl}${year}${month}${day}_1500.html`];
};

const playlistPages = new Map<string, Array<string>>();
playlistPages.set(Categories.NUR_EIN_WORT, getUrlsForCategory("03", "08", "2025"));
playlistPages.set(Categories.ONE_LOVE, getUrlsForCategory("27", "07", "2025"));
playlistPages.set(Categories.DARKNESS, getUrlsForCategory("10", "08", "2025"));
playlistPages.set(Categories.FRIEND, getUrlsForCategory("17", "08", "2025"));
playlistPages.set(Categories.FIFTIES, getUrlsForCategory("24", "08", "2025"));
playlistPages.set(Categories.NIGHT, getUrlsForCategory("31", "08", "2025"));
playlistPages.set(Categories.DISKO, getUrlsForCategory("07", "09", "2025"));

playlistPages.set(Categories.HIP_HOP, getUrlsForCategory("12", "07", "2026"));
playlistPages.set(Categories.TIME, getUrlsForCategory("19", "07", "2026"));
playlistPages.set(Categories.HITS, getUrlsForCategory("26", "07", "2026"));
playlistPages.set(Categories.SCHAUSPIELERINNEN, [
 "https://www.radioeins.de/programm/sendungen/sendungen/376/2608/260802_sondersendung_32557.htm/musiktitel=true.html",
 "https://www.radioeins.de/programm/sendungen/sendungen/377/2608/260802_sondersendung_32558.htm/musiktitel=true.html",
 "https://www.radioeins.de/programm/sendungen/sendungen/378/2608/260802_sondersendung_32559.htm/musiktitel=true.html",
]);
playlistPages.set(Categories.WEIHNACHT, [
  "https://www.radioeins.de/programm/sendungen/sendungen/376/2612/261225_sondersendung_34020.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/377/2612/261225_sondersendung_34021.htm/musiktitel=true.html", "https://www.radioeins.de/programm/sendungen/sendungen/378/2612/261225_sondersendung_34022.htm/musiktitel=true.html",
]);
playlistPages.set(Categories.GLAMROCK, [
  "https://www.radioeins.de/programm/sendungen/sendungen/376/2608/260809_sondersendung_32625.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/377/2608/260809_sondersendung_32626.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/378/2608/260809_sondersendung_32627.htm/musiktitel=true.html",
]);
playlistPages.set(Categories.MELANCHOLIE, [
  "https://www.radioeins.de/programm/sendungen/sendungen/376/2608/260816_sondersendung_32693.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/377/2608/260816_sondersendung_32694.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/378/2608/260816_sondersendung_32695.htm/musiktitel=true.html"
]);
playlistPages.set(Categories.BESTER_SONG, [
  "https://www.radioeins.de/programm/sendungen/sendungen/376/2608/260823_sondersendung_32761.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/377/2608/260823_sondersendung_32762.htm/musiktitel=true.html",
  "https://www.radioeins.de/programm/sendungen/sendungen/378/2608/260823_sondersendung_32763.htm/musiktitel=true.html"
]);

const finalPlaylistPage: Map<string, string> = new Map();
finalPlaylistPage.set(Categories.WEIHNACHT, "https://www.radioeins.de/musik/top_100/2026/weihnachten/die_top_100.html");
finalPlaylistPage.set(Categories.DARKNESS, "https://www.radioeins.de/musik/top_100/2025/dark-wave/our_darkness_die_top_100.html");
finalPlaylistPage.set(Categories.ONE_LOVE, "https://www.radioeins.de/musik/top_100/2025/reggae/reggae_die_top_100.html");
finalPlaylistPage.set(Categories.NUR_EIN_WORT, "https://www.radioeins.de/musik/top_100/2025/wort/nur_ein_wort_die_top_100.html");
finalPlaylistPage.set(Categories.FRIEND, "https://www.radioeins.de/musik/top_100/2025/freundschaft/die_top_100.html");
finalPlaylistPage.set(Categories.FIFTIES, "https://www.radioeins.de/musik/top_100/2025/wort/");
finalPlaylistPage.set(Categories.NIGHT, "https://www.radioeins.de/musik/top_100/2025/nacht/up_north_die_top_100.html");
finalPlaylistPage.set(Categories.DISKO, "https://www.radioeins.de/musik/top_100/2025/disco/die_top_100.html");

finalPlaylistPage.set(Categories.TIME, "https://www.radioeins.de/musik/top_100/2026/zeit/die_top_100.html");
finalPlaylistPage.set(Categories.HIP_HOP, "https://www.radioeins.de/musik/top_100/2026/deutscher-hip-hop/die_top_100.html");
finalPlaylistPage.set(Categories.HITS, "https://www.radioeins.de/musik/top_100/2026/schlager-chansons/die_top_100.html");
finalPlaylistPage.set(Categories.SCHAUSPIELERINNEN, "https://www.radioeins.de/musik/top_100/2026/singende-schauspieler-innen/die_top_100.html");
finalPlaylistPage.set(Categories.GLAMROCK, "https://www.radioeins.de/musik/top_100/2026/glamrock/die_top_100.html");
finalPlaylistPage.set(Categories.MELANCHOLIE, "https://www.radioeins.de/musik/top_100/2026/melancholie/die_top_100.html");
finalPlaylistPage.set(Categories.BESTER_SONG, "https://www.radioeins.de/musik/top_100/2026/bester-song/die_top_100.html");


export const getFinalPunkte = async (sonntagsId: string): Promise<Array<PlaylistSong>> => {
  const finalListUrl = finalPlaylistPage.get(sonntagsId)!;
  const request = await fetch(finalListUrl);
  const htmlPage = await request.text();

  const finalPlaylist = extractSongsFromFinalPlaylist(htmlPage);

  return finalPlaylist.map((value, index) => ({
    ...value,
    position: index + 1,
  }))
}

export const getLivePunkte = async (sonntagsId: string): Promise<Array<PlaylistSong>> => {
  const pages = playlistPages.get(sonntagsId)
  if(!pages) {
    return [];
  }
  const htmlPages = await Promise.all(pages.map(async (url) => {
    const res = await fetch(url);
    if (res.status === 200) {
      return res.text();
    }
    return false;
  }))


  const playlist: Array<Song> = htmlPages
    .filter((a) => typeof a === "string")
    .map((text) => {
      return extractSongsFromHtml(text);
    })
    .flat(1);
  
  
  return playlist.map((s, index) => ({
    ...s,
    position: 100 - index,
  }));
};
