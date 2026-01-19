import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import ChartPanel from './ChartPanel.jsx'

const TaggerPerformance = ({ categories = [], tagged = [], total = [] }) => {
    const options = {
        chart: { type: "column" },
        title: { text: "ביצועים" },
        xAxis: { categories },
        yAxis: {
            min: 0,
            title: { text: "כמות" },
        },
        series: [
            {
                name: "תויג",
                data: tagged,
                color: "blue"
            },
            {
                name: "סה״כ",
                data: total,
                color: "orange"
            },
        ],
    };
    return (
        <ChartPanel
            title="ניתוח מתייגים"
            subtitle="ציוצים פר מתייג"
            loading={false}

        >
            <HighchartsReact highcharts={Highcharts} options={options} />
        </ChartPanel>
    )
}

export default TaggerPerformance
