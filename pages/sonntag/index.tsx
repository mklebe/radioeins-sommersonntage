import Link from "next/link";
import { getSonntage, getUserById } from "../../services/database";
import { SerializableSonntag, Sonntag, User } from "../../types";
import { GetServerSidePropsContext } from "next";
import { Box, Card, Grid, Typography } from "@mui/material";

export default function SonntagPage({ sonntage, user, results }: {sonntage: Array<SerializableSonntag>, user: User, results: Array<SerializableSonntag>}) {
  return (
    <div>
      <Typography variant="h2" sx={{mb: "24px"}}>Hallo {user.name}</Typography>
      <Typography variant="h4" sx={{mb: "16px"}}>Tippabgaben</Typography>
      <Grid
        container
        spacing={2}
        columns={5}
        sx={{
          mb: "24px",
          gridtemplatecolumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(5, 1fr)'
          }
        }}
        
      >
        {sonntage
          .map(( {id, name, date} ) => {
            return (
              <Card sx={{p: "8px"}} key={name}>
                <Link key={id} href={`/sonntag/${id}`}>
                  {name}<br /><br />
                  {date}
                </Link>
              </Card>
            )
          })}
      </Grid>
      <Typography variant="h4" sx={{mb: "16px"}}>Ergebnisse</Typography>
      <Grid
        container
        spacing={2}
        columns={5}
        
      >
        {results
          .map(( {id, name} ) => {
            return (
              <Grid key={name} size={1}>
                <Card sx={{p: "8px"}} >
                  <Link key={id} href={`/ergebnisse/${id}`}>
                    {name}<br /><br />
                  </Link>
                </Card>
              </Grid>
            )
          })}
      </Grid>
    </div>
  )
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const sonntage = await getSonntage();
  const { userid } = context.req.cookies;

  if(userid === undefined) {
    console.warn(`Called /sonntag without userid, redirecting to login page`);
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      }
    }
  }

  const user = await getUserById(userid);
  if(!user) {
    console.warn(`Could not retrieve user with id ${userid}, redirecting to login page.`);
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      }
    }
  }

  if (!sonntage) {
    return {
      notFound: true,
    }
  }

  const sortedSonntage = sonntage
    .filter((a) => a.date.getTime() > new Date().getTime())
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  const sealedSonntage: Array<SerializableSonntag> = sonntage
    .filter((a) => a.date.getTime() < new Date().getTime())
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .map((s: Sonntag) => ({
      ...s,
      date: s.date.toLocaleDateString(),
    }))

  const serializableSonntag: Array<SerializableSonntag> = sortedSonntage.map((s: Sonntag) => ({
    ...s,
    date: s.date.toLocaleDateString(),
  }))

  return {
    props: {sonntage: serializableSonntag, user, results: sealedSonntage},
  }
};
