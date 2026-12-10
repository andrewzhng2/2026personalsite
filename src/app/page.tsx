import HomeStage from "@/components/home/HomeStage";
import ContactFooter from "@/components/home/ContactFooter";

export default function Home() {
  return (
    <main className="home">
      <h1 className="sr-only">AZ: seven pillars</h1>
      <HomeStage />
      <ContactFooter />
    </main>
  );
}
